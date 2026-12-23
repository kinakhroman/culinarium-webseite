import { ImageResponse } from "next/og";
import { renderImageOrHeal } from "@/lib/self-restart";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import { getWeekPlanRows } from "@/lib/menu-db";
import { getWeekStart, formatWeekRange, formatCurrency, DAYS_DE } from "@/lib/utils";

export const dynamic = "force-dynamic";

const FORMATS = {
  web: { w: 1200, h: 630 },
  square: { w: 1080, h: 1080 },
  story: { w: 1080, h: 1920 },
  // A4 mit 300 dpi. Mit 1240×1754 (150 dpi) wirkten Fotos und Schrift im Ausdruck unscharf.
  print: { w: 2480, h: 3508 },
  // Kleineres, leichteres Format für E-Mail (lädt zuverlässig in Outlook;
  // 1080px war ~1,5 MB/4 s und wurde von Mail-Clients abgebrochen).
  mail: { w: 760, h: 760 },
} as const;

const PAPER = "#F8F1E7";
const SURFACE = "#F0E5D4";
const INK = "#221A12";
const INK_SOFT = "#7A6A56";
const PAPRIKA = "#C0381C";

function font(name: string) {
  return readFileSync(join(process.cwd(), "public", "fonts", name));
}

/**
 * Bild als Data-URI direkt von der Platte – KEIN HTTP-Selbstabruf.
 * (Ein fehlgeschlagener Fetch ließ satori mit "Image size cannot be
 * determined" abstürzen → 503 für die ganze Grafik. Außerdem stimmt so der
 * Bildtyp immer: manche .png-Dateien enthalten recodierte JPEG-Daten.)
 */
function fileAsDataUri(p: string): string | null {
  try {
    if (!existsSync(p)) return null;
    const buf = readFileSync(p);
    // Schutz fürs knappe Speicherlimit auf dem Shared-Hosting
    if (buf.length > 3_000_000) return null;
    const mime =
      buf[0] === 0x89 ? "image/png" : buf[0] === 0xff ? "image/jpeg" : null;
    if (!mime) return null;
    return `data:${mime};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Gericht-Foto als Data-URI, wenn die Datei existiert. */
function dishPhotoUrl(slug: string | null | undefined): string | null {
  if (!slug) return null;
  return fileAsDataUri(join(process.cwd(), "public", "images", "menu", `${slug}.png`));
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ format: string }> }
) {
  const { format } = await params;
  const size = FORMATS[format as keyof typeof FORMATS] ?? FORMATS.square;
  const s = size.h / 1080; // Skalierung relativ zum Quadrat
  // Horizontale Skalierung für Kopf-/Titel-/Fußzeile: bei sehr hohen Formaten
  // (Story) an der BREITE deckeln, sonst läuft der Kopf rechts aus dem Bild.
  // Faktor 1.414 = Verhältnis beim A4-Druck (dort passt alles gerade gut).
  const hs = Math.min(s, (size.w / 1080) * 1.414);

  // Optional ?week=YYYY-MM-DD (fürs Druck-Archiv); sonst aktuelle Woche
  const weekParam = new URL(req.url).searchParams.get("week");
  let weekStart: Date;
  if (weekParam && /^\d{4}-\d{2}-\d{2}$/.test(weekParam)) {
    weekStart = new Date(`${weekParam}T00:00:00`);
    weekStart.setHours(0, 0, 0, 0);
  } else {
    weekStart = getWeekStart();
  }
  const rows = await getWeekPlanRows(weekStart);
  const logoImg = fileAsDataUri(join(process.cwd(), "public", "images", "logo-emblem.png"));

  const byDay: Record<
    number,
    { name: string; price: number; note: string | null; slug: string; allergens: string | null }[]
  > = { 0: [], 1: [], 2: [], 3: [], 4: [] };
  for (const r of rows) {
    if (r.dayOfWeek >= 0 && r.dayOfWeek <= 4) {
      byDay[r.dayOfWeek].push({ name: r.name, price: r.price, note: r.note, slug: r.slug, allergens: r.allergens });
    }
  }

  const hasItems = rows.length > 0;
  // Allergene nur im A4-Aushang (PDF): dort ist Platz, und dort werden sie gebraucht.
  const showAllergens = format === "print";

  // Einheitspreis erkennen: haben ALLE Gerichte (Mo–Fr) denselben Preis > 0,
  // wird der Preis nur EINMAL oben gezeigt (statt in jeder Zeile) – das schafft
  // Platz für größere Fotos.
  const planned = rows.filter((r) => r.dayOfWeek >= 0 && r.dayOfWeek <= 4);
  const prices = planned.map((r) => r.price);
  const uniformPrice =
    prices.length > 0 && prices.every((p) => p > 0 && p === prices[0]) ? prices[0] : null;

  // Schrift der Gerichtnamen an den LÄNGSTEN Namen der Woche UND die Formatbreite
  // koppeln, damit lange Namen nicht unten aus der Karte laufen (v. a. Story:
  // schmale Textspalte bei großer Skalierung → Text braucht kleinere Schrift).
  const maxNameLen = planned.reduce((m, r) => Math.max(m, r.name.length), 0);
  // Textspaltenbreite normalisiert auf Quadrat-Einheiten (685 = Spalte im 1080er-Quadrat)
  const textCapacity = (size.w * 0.69 - 60 * s) / s;
  const effLen = (maxNameLen * 685) / Math.max(textCapacity, 1);
  const printDishFont =
    effLen >= 90 ? 18 : effLen >= 70 ? 21 : effLen >= 50 ? 24 : effLen >= 40 ? 27 : effLen >= 30 ? 30 : 33;

  // Vollständig rendern + bei Render-Fehler Prozess-Neustart einplanen
  // (Selbstheilung nach der Foto-Generierung, siehe src/lib/self-restart.ts).
  const RULE = "rgba(34,26,18,0.28)";
  const photoW = Math.round(size.w * 0.3);
  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: PAPER,
          fontFamily: "Hanken",
          color: INK,
        }}
      >
        {/* Kopf: Logo und Name links, Zeiten rechts, darunter eine Linie */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            margin: `0 ${52 * hs}px`,
            padding: `${22 * hs}px 0 ${18 * hs}px`,
            borderBottom: `${2 * hs}px solid ${INK}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            {logoImg && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoImg}
                alt=""
                width={70 * hs}
                height={70 * hs}
                style={{ width: 70 * hs, height: 70 * hs, marginRight: 18 * hs }}
              />
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 46 * hs, lineHeight: 1 }}>
                Culinarium
              </div>
              <div style={{ display: "flex", fontSize: 18 * hs, color: INK_SOFT, marginTop: 6 * hs }}>
                am Biesenhorst
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div style={{ display: "flex", fontSize: 18 * hs, color: INK_SOFT }}>Mittagstisch</div>
            <div style={{ display: "flex", fontSize: 24 * hs, fontWeight: 700, marginTop: 4 * hs }}>
              Montag bis Freitag
            </div>
          </div>
        </div>

        {/* Titel links, Preis rechts – beides als Schrift, ohne Plakette */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            padding: `${16 * hs}px ${52 * hs}px ${12 * hs}px`,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 52 * hs, lineHeight: 1 }}>
              Menü der Woche
            </div>
            <div style={{ display: "flex", fontSize: 24 * hs, color: INK_SOFT, marginTop: 8 * hs }}>
              {formatWeekRange(weekStart)}
            </div>
          </div>
          {uniformPrice !== null && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <div
                style={{
                  display: "flex",
                  fontFamily: "Fraunces",
                  fontSize: 52 * hs,
                  lineHeight: 1,
                  color: PAPRIKA,
                  whiteSpace: "nowrap",
                }}
              >
                {formatCurrency(uniformPrice)}
              </div>
              <div style={{ display: "flex", fontSize: 20 * hs, color: INK_SOFT, marginTop: 8 * hs }}>
                pro Gericht, mit Salat
              </div>
            </div>
          )}
        </div>

        {/* Tage: Foto links, Text rechts, getrennt durch feine Linien */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            padding: `0 ${52 * hs}px`,
            justifyContent: hasItems ? "flex-start" : "center",
          }}
        >
          {hasItems ? (
            DAYS_DE.slice(0, 5).map((dayName, i) => {
              const dishes = byDay[i];
              const empty = dishes.length === 0;
              const dayImg = empty
                ? null
                : dishes.map((d) => dishPhotoUrl(d.slug)).find(Boolean) || null;
              // Aushang mit Allergen-Zeilen: Schrift des Tages so weit verkleinern,
              // dass alle Gerichte in die Zeile passen (sonst ueberdeckt der Text den Wochentag).
              let k = 1;
              if (showAllergens && !empty) {
                const AVAIL = 86; // nutzbare Hoehe unter dem Wochentag, in Quadrat-Einheiten
                const need = (f: number) =>
                  dishes.reduce((sum, d, j) => {
                    const perLine = Math.max(8, Math.floor(textCapacity / (printDishFont * f * 0.68)));
                    const lines = Math.ceil(d.name.length / perLine);
                    return (
                      sum +
                      lines * printDishFont * f * 1.16 +
                      (d.allergens ? 19.2 * f : 0) +
                      (j > 0 ? 7 * f : 0)
                    );
                  }, 0);
                while (k > 0.55 && need(k) > AVAIL) k -= 0.05;
              }
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    flex: 1,
                    alignItems: "stretch",
                    borderTop: `${1.5 * s}px solid ${RULE}`,
                    padding: `${9 * s}px 0`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      position: "relative",
                      width: photoW,
                      flexShrink: 0,
                      backgroundColor: SURFACE,
                    }}
                  >
                    {dayImg && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={dayImg}
                        alt=""
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    )}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      flex: 1,
                      justifyContent: "center",
                      padding: `0 0 0 ${32 * s}px`,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        fontFamily: "Fraunces",
                        fontSize: 25 * s,
                        lineHeight: 1,
                        color: empty ? INK_SOFT : PAPRIKA,
                        marginBottom: 9 * s,
                      }}
                    >
                      {dayName}
                    </div>
                    {empty ? (
                      <div style={{ display: "flex", fontSize: 26 * s, color: INK_SOFT }}>Ruhetag</div>
                    ) : (
                      dishes.map((d, j) => (
                        <div key={j} style={{ display: "flex", flexDirection: "column", marginTop: j > 0 ? 7 * s * k : 0 }}>
                          <div
                            style={{
                              display: "flex",
                              fontWeight: 700,
                              fontSize: printDishFont * s * k,
                              color: INK,
                              lineHeight: 1.16,
                            }}
                          >
                            {d.name}
                          </div>
                          {showAllergens && d.allergens && (
                            <div
                              style={{
                                display: "flex",
                                fontSize: 13.5 * s * Math.max(k, 0.85),
                                color: INK_SOFT,
                                lineHeight: 1.2,
                                marginTop: 3 * s * k,
                              }}
                            >
                              {`Allergene: ${d.allergens}`}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                  {uniformPrice === null && !empty && dishes[0] && dishes[0].price > 0 && (
                    <div
                      style={{
                        display: "flex",
                        alignSelf: "center",
                        fontFamily: "Fraunces",
                        fontSize: 30 * s,
                        color: PAPRIKA,
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                        marginLeft: 20 * s,
                      }}
                    >
                      {formatCurrency(dishes[0].price)}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div style={{ display: "flex", fontSize: 36 * s, color: INK_SOFT }}>
              Das Menü dieser Woche folgt in Kürze.
            </div>
          )}
        </div>

        {showAllergens && hasItems && (
          <div
            style={{
              display: "flex",
              fontSize: 13.5 * s,
              color: INK_SOFT,
              padding: `${6 * s}px ${52 * hs}px ${8 * s}px`,
            }}
          >
            Steht bei einem Gericht keine Allergen-Angabe, fragen Sie bitte an der Theke nach.
          </div>
        )}

        {/* Fuß: flaches dunkles Band mit Adresse und Kontakt */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: INK,
            color: PAPER,
            padding: `${14 * hs}px ${52 * hs}px`,
          }}
        >
          <div style={{ display: "flex", fontWeight: 700, fontSize: 22 * hs, whiteSpace: "nowrap" }}>culinarium-berlin.de</div>
          <div style={{ display: "flex", fontSize: 19 * hs, whiteSpace: "nowrap" }}>
            Am alten Flugplatz 100 · 030 56553364
          </div>
        </div>
      </div>
    ),
    {
      width: size.w,
      height: size.h,
      fonts: [
        { name: "Fraunces", data: font("fraunces-latin-500-normal.woff"), weight: 500, style: "normal" },
        { name: "FrauncesX", data: font("fraunces-latin-ext-500-normal.woff"), weight: 500, style: "normal" },
        { name: "Hanken", data: font("hanken-500.woff"), weight: 500, style: "normal" },
        { name: "HankenX", data: font("hanken-500-ext.woff"), weight: 500, style: "normal" },
        { name: "Hanken", data: font("hanken-700.woff"), weight: 700, style: "normal" },
        { name: "HankenX", data: font("hanken-700-ext.woff"), weight: 700, style: "normal" },
      ],
    }
  );
  return renderImageOrHeal(image, req, `menu-poster/${format}`);
}

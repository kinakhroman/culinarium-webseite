import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "../../../../../auth";
import { translateAndStructureMenu, generateCaptions } from "@/lib/ai-content";
import { setWeeklyPlan } from "@/lib/weekly-plan";
import { generateDishPhoto } from "@/lib/ai-image";
import { scheduleSelfRestart } from "@/lib/self-restart";
import { postToBoth } from "@/lib/social-publish";
import { formatWeekRange, slugify } from "@/lib/utils";
import { getWeekPlanRows } from "@/lib/menu-db";
import { addAllergens, weeklyAllergenBlock, WEEKLY_ALLERGEN_FALLBACK } from "@/lib/allergen-caption";

export const dynamic = "force-dynamic";
export const maxDuration = 300; // Übersetzung + Fotos + Posten kann dauern

/**
 * Liest aus dem rohen Menütext ein Wochen-Datum (z. B. „Меню з 22.06 по 26.06",
 * „vom 22.06.2026", „22.06.–26.06.") und gibt den **Montag** dieser Woche als
 * YYYY-MM-DD zurück. Ohne erkennbares Datum: undefined (→ aktuelle Woche).
 */
function parseWeekStartFromText(text: string): string | undefined {
  // Nur den Kopfbereich betrachten (erste ~120 Zeichen) – dort steht das Wochendatum,
  // nicht in den Gericht-Zeilen.
  const head = text.slice(0, 120);
  // Trenner: Punkt, Slash ODER Leerzeichen – die Kollegen schreiben auch
  // „Меню 3 08 по 7 08" (ohne Punkte); das lief sonst in die AKTUELLE Woche
  // und hat sie überschrieben (passiert am 25.07.2026).
  const m = head.match(/(\d{1,2})[.\/\s]+(\d{1,2})(?:[.\/](\d{2,4}))?/);
  if (!m) return undefined;
  const day = parseInt(m[1], 10);
  const month = parseInt(m[2], 10);
  if (day < 1 || day > 31 || month < 1 || month > 12) return undefined;
  let year: number;
  if (m[3]) {
    year = m[3].length <= 2 ? 2000 + parseInt(m[3], 10) : parseInt(m[3], 10);
  } else {
    const now = new Date();
    year = now.getFullYear();
    // Jahreswechsel: Im Nov/Dez eingetragenes Jan/Feb-Menü gehört ins nächste
    // Jahr. Früher wurde JEDES Datum >2 Wochen in der Vergangenheit ins
    // Folgejahr geschoben – so landete ein Menü „30.08–03.09" im Oktober 2026
    // als Woche 30.08.2027 im Archiv.
    if (now.getMonth() >= 10 && month <= 2) year += 1;
  }
  const d = new Date(year, month - 1, day);
  if (isNaN(d.getTime())) return undefined;
  // auf Montag dieser Woche snappen (weekStart ist immer ein Montag)
  const dow = d.getDay(); // 0=So … 6=Sa
  d.setDate(d.getDate() + (dow === 0 ? -6 : 1 - dow));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

/**
 * POST /api/admin/publish-week
 * Der 1-Klick-Vollautomat: nimmt das rohe Wochenmenü (beliebige Sprache,
 * z. B. Ukrainisch) und erledigt alles:
 *   1. Übersetzen & strukturieren (Claude)
 *   2. Wochenplan auf der Website setzen
 *   3. Fehlende Gericht-Fotos generieren (Gemini)
 *   4. Social-Captions schreiben (Claude)
 *   5. Auf Instagram + Facebook posten (Meta) – falls Token gesetzt,
 *      sonst werden Entwürfe gespeichert
 *
 * Body: { rawText: string, weekStart?: "YYYY-MM-DD", defaultPrice?: number, post?: boolean }
 * Auth: Admin-Session ODER x-api-key === MENU_API_KEY
 */
export async function POST(req: Request) {
  const session = await auth();
  const isAdmin = !!session?.user && session.user.role === "ADMIN";
  const token =
    req.headers.get("x-api-key") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";
  const tokenOk = !!process.env.MENU_API_KEY && token === process.env.MENU_API_KEY;
  if (!isAdmin && !tokenOk) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const rawText = String(body?.rawText || "").trim();
  if (rawText.length < 10) {
    return NextResponse.json(
      { error: "Bitte das Wochenmenü als Text einfügen (mind. 10 Zeichen)." },
      { status: 400 }
    );
  }
  const defaultPrice = typeof body?.defaultPrice === "number" ? body.defaultPrice : 6.9;
  const doPost = body?.post !== false;

  const steps: Record<string, unknown> = {};

  // 1) Übersetzen & strukturieren
  let items;
  try {
    const translated = await translateAndStructureMenu(rawText, defaultPrice);
    items = translated.items;
    steps.uebersetzung = { ok: true, gerichte: items.length };
  } catch (e) {
    return NextResponse.json(
      { error: `Übersetzung fehlgeschlagen: ${e instanceof Error ? e.message : "Fehler"}` },
      { status: 502 }
    );
  }
  if (!items?.length) {
    return NextResponse.json(
      { error: "Im Text wurden keine Gerichte erkannt." },
      { status: 400 }
    );
  }

  // 2) Wochenplan setzen – Woche aus dem Text erkennen (sonst aktuelle Woche)
  const weekStartInput = body?.weekStart || parseWeekStartFromText(rawText);
  const { weekStart, count } = await setWeeklyPlan(items, weekStartInput);
  steps.wochenplan = { ok: true, count, weekErkannt: !!weekStartInput };

  // 3) Fehlende Fotos generieren (best effort, parallel)
  const photoResults = await Promise.all(
    items.map(async (it) => {
      const slug = slugify(it.name);
      const r = await generateDishPhoto(slug, it.name);
      return { slug, ...r };
    })
  );
  steps.fotos = {
    neu: photoResults.filter((p) => p.ok && !p.skipped).map((p) => p.slug),
    vorhanden: photoResults.filter((p) => p.skipped).map((p) => p.slug),
    fehler: photoResults.filter((p) => !p.ok).map((p) => `${p.slug}: ${p.error}`),
  };

  // 4) Captions schreiben
  const weekRange = formatWeekRange(weekStart);
  let captions: { instagram: string; facebook: string } | null = null;
  try {
    captions = await generateCaptions(items, weekRange);
    // Allergene je Gericht fest anhängen (Stand der Datenbank, nicht der KI überlassen)
    const allergenBlock = weeklyAllergenBlock(await getWeekPlanRows(weekStart));
    captions = {
      instagram: addAllergens(captions.instagram, allergenBlock, WEEKLY_ALLERGEN_FALLBACK),
      facebook: addAllergens(captions.facebook, allergenBlock, WEEKLY_ALLERGEN_FALLBACK),
    };
    steps.captions = { ok: true };
  } catch (e) {
    steps.captions = { ok: false, error: e instanceof Error ? e.message : "Fehler" };
  }

  // 5) Posten (oder Entwurf speichern)
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://culinarium-berlin.de";
  const posterUrl = `${baseUrl}/api/menu-poster/square`;
  const metaReady = !!(
    (process.env.META_GRAPH_TOKEN || process.env.FACEBOOK_PAGE_ACCESS_TOKEN) &&
    process.env.FACEBOOK_PAGE_ID &&
    process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID
  );

  if (captions) {
    if (doPost && metaReady) {
      const results = await postToBoth(captions.instagram, posterUrl);
      for (const r of results) {
        await db.socialPost.create({
          data: {
            platform: r.platform,
            caption: r.platform === "facebook" ? captions.facebook : captions.instagram,
            imageUrl: posterUrl,
            status: r.ok ? "POSTED" : "FAILED",
            postedAt: r.ok ? new Date() : null,
            error: r.error || null,
          },
        });
      }
      steps.social = { posted: results.filter((r) => r.ok).map((r) => r.platform),
        fehler: results.filter((r) => !r.ok).map((r) => `${r.platform}: ${r.error}`) };
    } else {
      for (const platform of ["instagram", "facebook"] as const) {
        await db.socialPost.create({
          data: {
            platform,
            caption: captions[platform],
            imageUrl: posterUrl,
            status: "DRAFT",
          },
        });
      }
      steps.social = {
        posted: [],
        hinweis: metaReady
          ? "Posten deaktiviert (post: false) – Entwürfe gespeichert."
          : "Meta-Token fehlt – Captions als Entwürfe gespeichert.",
      };
    }
  }

  // Selbstheilung: Nach der Foto-Generierung (Gemini + sharp/libvips) kann
  // dieser Prozess keine Grafiken mehr rendern – Poster/PDF/Story liefern
  // dann 503 (Incidents 24.08., 28.08., 04.09.2026). Deshalb nach dem
  // Antworten sauber beenden; LiteSpeed startet beim nächsten Aufruf frisch.
  const neueFotos = photoResults.filter((p) => p.ok && !p.skipped).length;
  if (neueFotos > 0) {
    scheduleSelfRestart(2000, `publish-week: ${neueFotos} Fotos generiert`);
  }

  return NextResponse.json({
    success: true,
    weekStart: weekRange,
    gerichte: items.map((i) => ({ tag: i.dayOfWeek, name: i.name, preis: i.price })),
    captions,
    steps,
  });
}

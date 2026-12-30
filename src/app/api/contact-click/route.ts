import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { CONTACT_KINDS, CONTACT_SOURCES, countedPage } from "@/lib/contact-count";

const schema = z.object({
  kind: z.enum(CONTACT_KINDS),
  source: z.enum(CONTACT_SOURCES),
  path: z.string().startsWith("/").max(300),
});

// Bremse gegen Skripte: höchstens 20 Meldungen pro Stunde je Anschluss, nur im Arbeitsspeicher.
const LIMIT = 20;
const WINDOW_MS = 60 * 60 * 1000;
const recent = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  // Abgelaufene Einträge bei jeder Meldung entfernen, damit keine Adresse länger liegen bleibt als nötig.
  for (const [key, times] of recent) {
    const fresh = times.filter((t) => now - t < WINDOW_MS);
    if (fresh.length) recent.set(key, fresh);
    else recent.delete(key);
  }
  const times = recent.get(ip) ?? [];
  if (times.length >= LIMIT) return true;
  recent.set(ip, [...times, now]);
  if (recent.size > 5000) recent.clear();
  return false;
}

/** POST /api/contact-click – erhöht die Tageszahl für Anruf, WhatsApp oder Formular um eins. */
export async function POST(req: Request) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return NextResponse.json({ error: "Nicht erlaubt" }, { status: 403 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Ungültige Angaben" }, { status: 400 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unbekannt";
  if (tooMany(ip)) return NextResponse.json({ error: "Zu viele Meldungen" }, { status: 429 });

  const { kind, source, path } = parsed.data;
  const page = countedPage(path);
  // sv-SE liefert das Datum als JJJJ-MM-TT
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

  try {
    // In einem Schritt, damit gleichzeitige Klicks nicht verloren gehen.
    await db.$executeRaw`
      INSERT INTO \`ContactCount\` (\`day\`, \`kind\`, \`source\`, \`page\`, \`count\`)
      VALUES (${day}, ${kind}, ${source}, ${page}, 1)
      ON DUPLICATE KEY UPDATE \`count\` = \`count\` + 1
    `;
  } catch (e) {
    console.error("[contact-click] Zählen fehlgeschlagen:", e);
    return NextResponse.json({ error: "Nicht gezählt" }, { status: 503 });
  }
  return new NextResponse(null, { status: 204 });
}

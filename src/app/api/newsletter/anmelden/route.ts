import { NextResponse } from "next/server";
import { requestSignup } from "@/lib/newsletter";
import { newsletterSignupSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

// Bremse gegen Massen-Anmeldungen: höchstens 5 pro Stunde je Absender-IP.
const LIMIT = 5;
const WINDOW_MS = 60 * 60 * 1000;
const recent = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  // Abgelaufene Einträge entfernen, damit keine IP länger als eine Stunde gehalten wird.
  for (const [key, times] of recent) {
    if (times.every((t) => now - t >= WINDOW_MS)) recent.delete(key);
  }
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= LIMIT) return true;
  recent.set(ip, [...times, now]);
  return false;
}

const BUSY = "Gerade kommen sehr viele Anmeldungen an. Bitte in einer Stunde noch einmal versuchen.";
const FAILED = "Die Bestätigungsmail konnte nicht verschickt werden. Bitte später noch einmal versuchen.";

/** POST { email }: schickt die Bestätigungsmail. In den Verteiler kommt die Adresse hier noch nicht. */
export async function POST(req: Request) {
  const parsed = newsletterSignupSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Bitte eine gültige E-Mail-Adresse eingeben." }, { status: 400 });
  }
  // Köderfeld ausgefüllt = Bot. Freundlich bestätigen, nichts speichern.
  if (parsed.data.website) return NextResponse.json({ success: true });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unbekannt";
  if (tooMany(ip)) return NextResponse.json({ error: BUSY }, { status: 429 });

  try {
    const result = await requestSignup(parsed.data.email);
    if (result === "busy") return NextResponse.json({ error: BUSY }, { status: 429 });
    if (result === "failed") return NextResponse.json({ error: FAILED }, { status: 502 });
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error("[newsletter] Anmeldung fehlgeschlagen:", e);
    return NextResponse.json({ error: FAILED }, { status: 500 });
  }
}

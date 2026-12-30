import { after, NextResponse } from "next/server";
import { auth } from "../../../../../auth";
import { MAX_DAYS, runKitchenAgent } from "@/lib/kitchen-agent/run";

export const dynamic = "force-dynamic";
export const maxDuration = 600;

async function authorized(req: Request): Promise<boolean> {
  const token =
    req.headers.get("x-api-key") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";
  if (process.env.MENU_API_KEY && token === process.env.MENU_API_KEY) return true;
  const session = await auth();
  return session?.user?.role === "ADMIN";
}

/**
 * POST /api/cron/kitchen-tenders – Küchen-Agent starten (werktags per GitHub Actions
 * oder im Admin über „Jetzt suchen").
 *   ?end=YYYY-MM-DD&days=10  ältere Tage gezielt nachholen
 *   ?quiet=1                 ohne Benachrichtigung (Erstbefüllung)
 * Antwortet nach der Suche. Unterlagen lesen und Mail folgen danach im Hintergrund.
 */
export async function POST(req: Request) {
  if (!(await authorized(req))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  const q = new URL(req.url).searchParams;
  const end = q.get("end") ?? undefined;
  const days = q.has("days") ? Number(q.get("days")) : undefined;
  if (end && (!/^\d{4}-\d{2}-\d{2}$/.test(end) || isNaN(Date.parse(end)))) {
    return NextResponse.json({ error: "end muss YYYY-MM-DD sein" }, { status: 400 });
  }
  if (days !== undefined && (!Number.isInteger(days) || days < 1 || days > MAX_DAYS)) {
    return NextResponse.json({ error: `days muss zwischen 1 und ${MAX_DAYS} liegen` }, { status: 400 });
  }
  try {
    const { result, finish } = await runKitchenAgent({ end, days, quiet: q.get("quiet") === "1" });
    after(() => finish().catch((e) => console.error("[kuechen-agent]", e)));
    // Fehler sichtbar machen: Bei 502 versucht es der Zeitplan erneut und meldet sonst rot.
    return NextResponse.json(result, { status: result.ok ? 200 : 502 });
  } catch (e) {
    console.error("[kuechen-agent]", e);
    return NextResponse.json({ error: "Suche fehlgeschlagen" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { confirmSignup } from "@/lib/newsletter";

export const dynamic = "force-dynamic";

/**
 * POST { token }: bestätigt die Anmeldung. Bewusst kein GET: Virenscanner in
 * Firmen-Postfächern öffnen Links automatisch und würden sonst für den Empfänger zustimmen.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  try {
    const result = await confirmSignup(String(body?.token ?? ""));
    return NextResponse.json({ result }, { status: result === "confirmed" ? 200 : 400 });
  } catch (e) {
    console.error("[newsletter] Bestätigung fehlgeschlagen:", e);
    return NextResponse.json({ result: "error" }, { status: 500 });
  }
}

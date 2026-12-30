import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "../../../../../../auth";
import { TENDER_STATUS } from "@/lib/kitchen-agent/status";

/** PATCH /api/admin/tenders/[id] – Stand oder Notiz einer Ausschreibung ändern (nur Admin). */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const data: { status?: string; note?: string | null } = {};
  if (typeof body?.status === "string") {
    if (!Object.hasOwn(TENDER_STATUS, body.status)) {
      return NextResponse.json({ error: "Ungültiger Status" }, { status: 400 });
    }
    data.status = body.status;
  }
  if (typeof body?.note === "string") data.note = body.note.trim().slice(0, 5000) || null;
  if (!Object.keys(data).length) {
    return NextResponse.json({ error: "Nichts zu ändern" }, { status: 400 });
  }
  const { count } = await db.kitchenTender.updateMany({ where: { id }, data });
  if (!count) return NextResponse.json({ error: "Nicht gefunden" }, { status: 404 });
  return NextResponse.json({ success: true });
}

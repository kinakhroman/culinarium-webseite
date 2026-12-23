import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "../../../../../auth";

/** Admin-Session ODER x-api-key === MENU_API_KEY (wie bei den anderen Admin-Routen). */
async function isAdmin(req: Request) {
  const key = process.env.MENU_API_KEY;
  if (key && req.headers.get("x-api-key") === key) return true;
  const session = await auth();
  return !!session?.user && session.user.role === "ADMIN";
}

/** PATCH /api/reviews/[id] – Bewertung freigeben oder ausblenden (nur Admin). */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  if (typeof body?.isVisible !== "boolean") {
    return NextResponse.json({ error: "Ungültige Angabe" }, { status: 400 });
  }
  try {
    await db.review.update({ where: { id }, data: { isVisible: body.isVisible } });
    return NextResponse.json({ success: true, isVisible: body.isVisible });
  } catch {
    return NextResponse.json({ error: "Nicht gefunden" }, { status: 404 });
  }
}

/** DELETE /api/reviews/[id] – Bewertung löschen (nur Admin). */
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin(req))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  const { id } = await params;
  try {
    await db.review.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Nicht gefunden" }, { status: 404 });
  }
}

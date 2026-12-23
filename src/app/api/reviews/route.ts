import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "../../../../auth";
import { guestReviewSchema, reviewSchema } from "@/lib/validators";
import { sendMail } from "@/lib/mailer";

const NOTIFY_EMAIL = "info@culinarium-berlin.de";

// Einfache Bremse gegen Massen-Einträge: höchstens 3 Bewertungen pro Stunde je Absender-IP.
const LIMIT = 3;
const WINDOW_MS = 60 * 60 * 1000;
const recent = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= LIMIT) {
    recent.set(ip, times);
    return true;
  }
  times.push(now);
  recent.set(ip, times);
  if (recent.size > 5000) recent.clear();
  return false;
}

export async function GET() {
  const reviews = await db.review.findMany({
    where: { isVisible: true },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(
    reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      createdAt: r.createdAt,
      name: r.authorName ?? r.user?.name ?? "Gast",
    }))
  );
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const session = await auth();

  // Angemeldete Kunden: wie bisher, sofort sichtbar.
  if (session?.user) {
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const review = await db.review.create({
      data: { ...parsed.data, userId: session.user.id },
    });
    return NextResponse.json({ success: true, id: review.id }, { status: 201 });
  }

  // Gäste ohne Konto (QR-Code im Lokal): erst nach Freigabe im Adminbereich sichtbar.
  const parsed = guestReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Bitte Sterne, Namen und mindestens 10 Zeichen Text angeben." },
      { status: 400 }
    );
  }
  const { name, rating, comment, website } = parsed.data;

  // Köderfeld ausgefüllt = Bot. Freundlich bestätigen, nichts speichern.
  if (website) return NextResponse.json({ success: true }, { status: 201 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unbekannt";
  if (tooMany(ip)) {
    return NextResponse.json(
      { error: "Von diesem Anschluss kamen gerade mehrere Bewertungen. Bitte später noch einmal versuchen." },
      { status: 429 }
    );
  }

  try {
    await db.review.create({
      data: { authorName: name, rating, comment, isVisible: false },
    });
  } catch (e) {
    console.error("[reviews] Speichern fehlgeschlagen:", e);
    return NextResponse.json(
      { error: "Die Bewertung konnte nicht gespeichert werden. Bitte später noch einmal versuchen." },
      { status: 500 }
    );
  }

  await sendMail({
    to: NOTIFY_EMAIL,
    subject: `Neue Bewertung: ${rating} von 5 Sternen`,
    text: `Neue Bewertung über die Webseite\n\nName: ${name}\nSterne: ${rating} von 5\n\n${comment}\n\nSie erscheint erst nach der Freigabe:\nhttps://culinarium-berlin.de/admin/bewertungen`,
  }).catch((e) => console.error("[reviews] Mail fehlgeschlagen:", e));

  return NextResponse.json({ success: true }, { status: 201 });
}

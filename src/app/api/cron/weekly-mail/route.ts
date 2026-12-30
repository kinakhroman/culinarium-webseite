import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "../../../../../auth";
import { getWeekStart, toISODateLocal } from "@/lib/utils";
import { sendWeeklyMenuMail } from "@/lib/weekly-mail";
import { deleteExpiredSignups } from "@/lib/newsletter";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/**
 * Wöchentlicher Menü-Versand per E-Mail an den festen Verteiler (Tabelle
 * MailingRecipient). Gedacht für Cron freitags – bewirbt standardmäßig das
 * Menü der KOMMENDEN Woche (passend zum Social-Wochenpost).
 *
 * Wochenwahl per Query:
 *   ?week=next     (Standard) – Menü der nächsten Woche
 *   ?week=current  – Menü der laufenden Woche (praktisch zum Testen)
 *   ?week=YYYY-MM-DD – Montag einer bestimmten Woche
 *
 * Auth: Admin-Session ODER x-api-key/Bearer === MENU_API_KEY ODER ?key=MENU_API_KEY
 */
async function authorized(req: Request): Promise<boolean> {
  const url = new URL(req.url);
  const keyParam = url.searchParams.get("key") || "";
  const header =
    req.headers.get("x-api-key") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";
  const apiKey = process.env.MENU_API_KEY;
  if (apiKey && (header === apiKey || keyParam === apiKey)) return true;
  const session = await auth();
  return !!session?.user && session.user.role === "ADMIN";
}

function resolveWeekStart(req: Request): Date {
  const week = new URL(req.url).searchParams.get("week") || "next";
  if (week === "current") return getWeekStart();
  if (/^\d{4}-\d{2}-\d{2}$/.test(week)) {
    const d = new Date(`${week}T00:00:00`);
    if (!isNaN(d.getTime())) return getWeekStart(d);
  }
  // Standard: kommende Woche
  const next = getWeekStart();
  next.setDate(next.getDate() + 7);
  return next;
}

async function run(req: Request) {
  const weekStart = resolveWeekStart(req);
  // Test-Versand an genau eine Adresse: ?to=mail@example.de (Verteiler bleibt unberührt)
  const to = new URL(req.url).searchParams.get("to") || undefined;

  // Nie bestätigte Newsletter-Anmeldungen aufräumen. Darf den Versand nicht aufhalten.
  await deleteExpiredSignups().catch((e) => console.error("[newsletter] Aufräumen fehlgeschlagen:", e));

  // Doppelversand-Schutz (nur echter Verteiler-Versand): Der Cron darf mehrfach
  // anlaufen (zweiter Versuch, falls der Server beim ersten nicht antwortet),
  // die Empfänger sollen die Wochen-Mail aber höchstens einmal bekommen.
  // Marker liegt als SocialPost-Eintrag (platform "mail") – keine eigene Tabelle nötig.
  const marker = `weekly-mail:${toISODateLocal(weekStart)}`;
  if (!to) {
    const already = await db.socialPost.findFirst({
      where: { platform: "mail", status: "POSTED", imageUrl: marker },
    });
    if (already) {
      return NextResponse.json({
        ok: true,
        skipped: "Wochenmenü-Mail für diese Woche bereits verschickt",
        weekStart: toISODateLocal(weekStart),
      });
    }
  }

  const result = await sendWeeklyMenuMail(weekStart, to ? { to } : undefined);
  if (!to && result.ok && (result.sent ?? 0) > 0) {
    await db.socialPost.create({
      data: {
        platform: "mail",
        caption: `[MAIL] Wochenmenü ${result.weekRange} an Verteiler (${result.sent}/${result.recipients})`,
        imageUrl: marker,
        status: "POSTED",
        postedAt: new Date(),
      },
    });
  }
  return NextResponse.json({ ...result, weekStart: toISODateLocal(weekStart), testTo: to });
}

export async function POST(req: Request) {
  if (!(await authorized(req))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  return run(req);
}

export async function GET(req: Request) {
  if (!(await authorized(req))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  return run(req);
}

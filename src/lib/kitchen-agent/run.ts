import { db } from "@/lib/db";
import { sendMail } from "@/lib/mailer";
import { sendTelegramMessage } from "@/lib/telegram";
import { fetchBerlin, fetchBundDay, fetchKoop, type FoundTender } from "./sources";
import { assessTender, TENDER_RATINGS, type TenderRating } from "./assess";

/**
 * Küchen-Agent: sucht Ausschreibungen für Verpflegung und Catering, bewertet und
 * speichert sie und meldet neue passende per Mail (und Telegram, falls eingerichtet).
 * Er gibt keine Angebote ab und schreibt keine Auftraggeber an.
 * Mit den Bauausschreibungen von Burck Bau hat er nichts zu tun.
 */
export const KITCHEN_TASK = "kueche-ausschreibungen";
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://culinarium-berlin.de";
const NOTIFY_EMAIL = "info@culinarium-berlin.de";
const DAY_MS = 86_400_000;
/** Pro Lauf höchstens so viele Tage laden (je Tag rund 5 MB). */
export const MAX_DAYS = 10;

const iso = (d: Date) => d.toISOString().slice(0, 10);
const titleKey = (s: string) => s.toLowerCase().replace(/\([^)]*\)\s*$/, "").replace(/[^a-z0-9äöüß]/g, "");

async function save(t: FoundTender): Promise<boolean> {
  const { region, ...data } = t;
  const { rating, reasons } = assessTender({ ...t, region });
  const row = { ...data, rating, reasons: reasons.join("\n") };

  const known = await db.kitchenTender.findUnique({ where: { externalKey: t.externalKey } });
  if (known) {
    // Eine Vorankündigung darf eine laufende Ausschreibung nicht zurückstufen.
    if (known.kind === "OPEN" && t.kind === "PLANNED") return false;
    // Aus Ankündigung wird Ausschreibung: noch einmal melden.
    const opened = known.kind === "PLANNED" && t.kind === "OPEN";
    await db.kitchenTender.update({
      where: { id: known.id },
      data: { ...row, ...(opened && known.status !== "DISMISSED" ? { notifiedAt: null } : {}) },
    });
    return false;
  }

  // Derselbe Auftrag steht oft in mehreren Quellen, die Fassung vom Bund hat mehr Angaben.
  const others = await db.kitchenTender.findMany({
    where: {
      source: { not: t.source },
      publishedAt: { gt: new Date(t.publishedAt.getTime() - 21 * DAY_MS) },
    },
    select: { id: true, title: true, buyer: true, source: true },
  });
  const twin = others.find(
    (o) =>
      titleKey(o.title) === titleKey(t.title) &&
      (!o.buyer || !t.buyer || titleKey(o.buyer) === titleKey(t.buyer))
  );
  if (twin) {
    if (t.source === "BUND") await db.kitchenTender.update({ where: { id: twin.id }, data: row });
    return false;
  }
  await db.kitchenTender.create({ data: row });
  return true;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Meldet noch nicht gemeldete, passende Ausschreibungen in einer Nachricht. */
async function notify(): Promise<number> {
  const rows = await db.kitchenTender.findMany({
    where: {
      notifiedAt: null,
      status: "NEW",
      rating: { in: ["GOOD", "CHECK"] },
      OR: [{ deadline: null }, { deadline: { gt: new Date() } }],
    },
    orderBy: [{ rating: "desc" }, { deadline: "asc" }],
    take: 20,
  });
  if (!rows.length) return 0;

  const date = (d: Date | null) =>
    d ? d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }) : "nicht angegeben";
  const lines = rows.map(
    (r) =>
      `${TENDER_RATINGS[r.rating as TenderRating]}: ${r.title}\n${r.buyer ?? "Auftraggeber siehe Unterlagen"}\nFrist: ${date(r.deadline)}\n${r.url}`
  );
  const link = `${BASE_URL}/admin/ausschreibungen`;
  const subject = `Küche: ${rows.length === 1 ? "1 neue Ausschreibung" : `${rows.length} neue Ausschreibungen`}`;
  const text = `Der Küchen-Agent hat etwas gefunden (nur Verpflegung und Catering).\n\n${lines.join("\n\n")}\n\nAlle ansehen: ${link}`;

  const [mail, telegram] = await Promise.all([
    sendMail({ to: NOTIFY_EMAIL, subject, text }),
    sendTelegramMessage({ text: escapeHtml(text).slice(0, 4000) }),
  ]);
  if (!mail && !telegram) return 0; // beim nächsten Lauf erneut versuchen
  await db.kitchenTender.updateMany({ where: { id: { in: rows.map((r) => r.id) } }, data: { notifiedAt: new Date() } });
  return rows.length;
}

export type KitchenRun = {
  ok: boolean;
  days: string[];
  found: number;
  created: number;
  notified: number;
  errors: string[];
};

/** Letzter Tag, bis zu dem lückenlos gesucht wurde. */
async function lastCompleteDay(): Promise<string | null> {
  const log = await db.agentLog.findFirst({
    where: { taskName: KITCHEN_TASK, details: { not: null } },
    orderBy: { createdAt: "desc" },
  });
  return log?.details ?? null;
}

/**
 * Ohne Angaben: ab dem letzten vollständig gelesenen Tag bis gestern.
 * end/days: gezielt nachholen (ändert den gemerkten Stand nicht).
 */
export async function runKitchenAgent(opts: { end?: string; days?: number; quiet?: boolean } = {}): Promise<KitchenRun> {
  // Der laufende Tag wird erst am Folgetag bereitgestellt.
  const yesterday = iso(new Date(Date.now() - DAY_MS));
  const manual = !!opts.end || !!opts.days;
  const last = manual ? null : await lastCompleteDay();
  let end = opts.end ?? yesterday;
  let count = Math.min(Math.max(opts.days ?? 4, 1), MAX_DAYS);
  if (last) {
    // Den letzten Tag noch einmal lesen: Er war beim vorigen Lauf vielleicht noch nicht vollständig.
    const gap = Math.round((Date.parse(yesterday) - Date.parse(last)) / DAY_MS) + 1;
    count = Math.min(Math.max(gap, 2), MAX_DAYS);
    // Nach langer Pause vorn beginnen, der nächste Lauf holt den Rest.
    if (gap > MAX_DAYS) end = iso(new Date(Date.parse(last) + (MAX_DAYS - 1) * DAY_MS));
  }
  const days = Array.from({ length: count }, (_, i) => iso(new Date(Date.parse(end) - (count - 1 - i) * DAY_MS)));

  const errors: string[] = [];
  let found = 0;
  let created = 0;
  const collect = async (load: () => Promise<FoundTender[]>) => {
    try {
      const list = await load();
      found += list.length;
      for (const t of list) if (await save(t)) created++;
    } catch (e) {
      errors.push(e instanceof Error ? e.message : "Unbekannter Fehler");
    }
  };
  // Nacheinander, damit der kleine Server nicht mehrere Zips gleichzeitig im Speicher hält.
  for (const day of days) await collect(() => fetchBundDay(day));
  // Nur wenn alle Tage gelesen wurden, darf der nächste Lauf dahinter weitermachen.
  const complete = errors.length === 0;
  await collect(fetchBerlin);
  await collect(fetchKoop);

  let notified = 0;
  if (opts.quiet) {
    await db.kitchenTender.updateMany({ where: { notifiedAt: null }, data: { notifiedAt: new Date() } });
  } else {
    notified = await notify().catch((e) => {
      errors.push(`Benachrichtigung: ${e instanceof Error ? e.message : "Fehler"}`);
      return 0;
    });
  }

  const ok = errors.length === 0;
  await db.agentLog.create({
    data: {
      taskName: KITCHEN_TASK,
      status: ok ? "SUCCESS" : "ERROR",
      message: ok
        ? `${days.length} Tage durchsucht, ${found} Treffer, ${created} neu`
        : errors.join("\n").slice(0, 2000),
      details: complete && !manual ? end : null,
    },
  });
  return { ok, days, found, created, notified, errors };
}

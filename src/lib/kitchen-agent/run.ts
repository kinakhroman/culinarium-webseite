import { db } from "@/lib/db";
import { sendMail } from "@/lib/mailer";
import { sendTelegramMessage } from "@/lib/telegram";
import { fetchBerlin, fetchBundDay, fetchKoop, type FoundTender } from "./sources";
import { assessTender, TENDER_RATINGS, type TenderRating } from "./assess";
import { docsLines, parseDocs } from "./docs-result";
import { MAX_TRIES, readTenderDocs } from "./read-docs";

/**
 * Küchen-Agent: sucht Ausschreibungen für Verpflegung und Catering, liest frei
 * zugängliche Unterlagen, bewertet und speichert alles und meldet neue passende per Mail (und Telegram, falls eingerichtet).
 * Er gibt keine Angebote ab und schreibt keine Auftraggeber an.
 * Mit den Bauausschreibungen von Burck Bau hat er nichts zu tun.
 */
export const KITCHEN_TASK = "kueche-ausschreibungen";
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://culinarium-berlin.de";
const NOTIFY_EMAIL = "info@culinarium-berlin.de";
const DAY_MS = 86_400_000;
/** Pro Lauf höchstens so viele Tage laden (je Tag rund 5 MB). */
export const MAX_DAYS = 10;
/** Danach kein weiteres Lesen beginnen: Der Aufruf bricht nach 240 s ab, eine Ausschreibung kann über 2 Minuten dauern. */
const DOCS_START_LIMIT_MS = 75_000;

const iso = (d: Date) => d.toISOString().slice(0, 10);
const titleKey = (s: string) => s.toLowerCase().replace(/\([^)]*\)\s*$/, "").replace(/[^a-z0-9äöüß]/g, "");

async function save(t: FoundTender): Promise<boolean> {
  const { region, ...data } = t;
  const known = await db.kitchenTender.findUnique({ where: { externalKey: t.externalKey } });
  const rated = (docsResult?: string | null) => {
    const { rating, reasons } = assessTender({ ...t, region }, parseDocs(docsResult));
    return { ...data, rating, reasons: reasons.join("\n") };
  };
  if (known) {
    // Eine Vorankündigung darf eine laufende Ausschreibung nicht zurückstufen.
    if (known.kind === "OPEN" && t.kind === "PLANNED") return false;
    // Aus Ankündigung wird Ausschreibung: noch einmal melden.
    const opened = known.kind === "PLANNED" && t.kind === "OPEN";
    await db.kitchenTender.update({
      where: { id: known.id },
      data: {
        ...rated(known.docsResult),
        // Neue Frist heißt meist geänderte Unterlagen: noch einmal lesen.
        ...(opened || known.deadline?.getTime() !== t.deadline?.getTime() ? { docsCheckedAt: null } : {}),
        ...(opened && known.status !== "DISMISSED" ? { notifiedAt: null } : {}),
      },
    });
    return false;
  }

  // Derselbe Auftrag steht oft in mehreren Quellen, die Fassung vom Bund hat mehr Angaben.
  const others = await db.kitchenTender.findMany({
    where: {
      source: { not: t.source },
      publishedAt: { gt: new Date(t.publishedAt.getTime() - 21 * DAY_MS) },
    },
    select: { id: true, title: true, buyer: true, source: true, docsResult: true },
  });
  const twin = others.find(
    (o) =>
      titleKey(o.title) === titleKey(t.title) &&
      (!o.buyer || !t.buyer || titleKey(o.buyer) === titleKey(t.buyer))
  );
  if (twin) {
    if (t.source === "BUND") await db.kitchenTender.update({ where: { id: twin.id }, data: rated(twin.docsResult) });
    return false;
  }
  await db.kitchenTender.create({ data: rated() });
  return true;
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/**
 * Liest die Unterlagen offener Ausschreibungen, die nach Titel und Größe passen könnten.
 * Was in diesem Lauf nicht mehr dran ist, liest der nächste.
 */
async function readDocs(startedAt: number): Promise<number> {
  const rows = await db.kitchenTender.findMany({
    where: {
      docsCheckedAt: null,
      kind: "OPEN",
      status: { in: ["NEW", "REVIEW"] },
      rating: { in: ["GOOD", "CHECK", "NOREF"] },
      OR: [{ deadline: null }, { deadline: { gt: new Date() } }],
    },
    orderBy: [{ deadline: "asc" }],
    take: 10,
  });
  let read = 0;
  for (const r of rows) {
    if (Date.now() - startedAt > DOCS_START_LIMIT_MS) break;
    const before = parseDocs(r.docsResult);
    const docs = await readTenderDocs(r.title, r.url, before?.status === "FAILED" ? before.tries : 0);
    // Ein älteres gutes Ergebnis nicht durch einen Fehlschlag ersetzen.
    if (docs.status === "FAILED" && before?.status === "OK") continue;
    const final = docs.status !== "FAILED" || docs.tries >= MAX_TRIES;
    // Die Region wird nicht gespeichert, der Hinweis auf einen fernen Ort steht schon in den Gründen.
    const far = r.reasons.split("\n").filter((x) => x.startsWith("Leistungsort weiter weg"));
    const { rating, reasons } = assessTender({ title: r.title, summary: r.summary, value: r.value, region: null }, docs);
    await db.kitchenTender.update({
      where: { id: r.id },
      data: {
        docsResult: JSON.stringify(docs),
        docsCheckedAt: final ? new Date() : null,
        rating: far.length && rating === "GOOD" ? "CHECK" : rating,
        reasons: [...reasons, ...far].join("\n"),
      },
    });
    if (docs.status === "OK") read++;
  }
  return read;
}

/** Meldet noch nicht gemeldete, passende Ausschreibungen in einer Nachricht. */
async function notify(): Promise<number> {
  const rows = await db.kitchenTender.findMany({
    where: {
      notifiedAt: null,
      status: "NEW",
      rating: { in: ["GOOD", "CHECK"] },
      // Erst melden, wenn die Unterlagen gelesen sind oder ein Versuch gescheitert ist.
      AND: [
        { OR: [{ deadline: null }, { deadline: { gt: new Date() } }] },
        { OR: [{ kind: "PLANNED" }, { docsResult: { not: null } }] },
      ],
    },
    orderBy: [{ rating: "desc" }, { deadline: "asc" }],
    take: 20,
  });
  if (!rows.length) return 0;
  const sortedOut = await db.kitchenTender.findMany({
    where: { notifiedAt: null, status: "NEW", rating: "NOREF" },
    select: { id: true },
  });

  const date = (d: Date | null) =>
    d ? d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }) : "nicht angegeben";
  const lines = rows.map((r) => {
    const docs = parseDocs(r.docsResult);
    return [
      `${TENDER_RATINGS[r.rating as TenderRating]}: ${r.title}`,
      r.buyer ?? "Auftraggeber siehe Unterlagen",
      `Frist: ${date(r.deadline)}`,
      ...(docs?.status === "OK" && docs.facts.summary ? [docs.facts.summary] : []),
      ...docsLines(docs),
      r.url,
    ].join("\n");
  });
  const out = sortedOut.length ? `\n\nAußerdem aussortiert, weil Referenzen verlangt werden: ${sortedOut.length}` : "";
  const link = `${BASE_URL}/admin/ausschreibungen`;
  const subject = `Küche: ${rows.length === 1 ? "1 neue Ausschreibung" : `${rows.length} neue Ausschreibungen`}`;
  const text = `Der Küchen-Agent hat etwas gefunden (nur Verpflegung und Catering).\n\n${lines.join("\n\n")}${out}\n\nAlle ansehen: ${link}`;

  const [mail, telegram] = await Promise.all([
    sendMail({ to: NOTIFY_EMAIL, subject, text }),
    sendTelegramMessage({ text: escapeHtml(text).slice(0, 4000) }),
  ]);
  if (!mail && !telegram) return 0; // beim nächsten Lauf erneut versuchen
  await db.kitchenTender.updateMany({ where: { id: { in: [...rows, ...sortedOut].map((r) => r.id) } }, data: { notifiedAt: new Date() } });
  return rows.length;
}

export type KitchenRun = {
  ok: boolean;
  days: string[];
  found: number;
  created: number;
  notified: number;
  /** Ausschreibungen, deren Unterlagen in diesem Lauf gelesen wurden */
  docsRead: number;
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
  const startedAt = Date.now();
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

  const docsRead = await readDocs(startedAt).catch((e) => {
    errors.push(`Unterlagen: ${e instanceof Error ? e.message : "Fehler"}`);
    return 0;
  });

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
        ? `${days.length} Tage durchsucht, ${found} Treffer, ${created} neu, ${docsRead} Unterlagen gelesen`
        : errors.join("\n").slice(0, 2000),
      details: complete && !manual ? end : null,
    },
  });
  return { ok, days, found, created, notified, docsRead, errors };
}

import { inflateRawSync } from "zlib";

/**
 * Quellen des Küchen-Agenten. Nur Verpflegung und Catering in Berlin und Brandenburg.
 *
 * 1. Bekanntmachungsservice des Bundes (oeffentlichevergabe.de): ein Zip pro Tag mit
 *    allen Bekanntmachungen als eForms-XML, auch kleine Aufträge unterhalb der EU-Schwelle.
 * 2. Vergabeplattform Berlin: RSS mit den neuesten 50 Bekanntmachungen, ohne Warengruppe,
 *    deshalb Auswahl über Wörter im Titel.
 * 3. Vergabekooperation Berlin (Stiftungen und Landesunternehmen wie BVG und
 *    Wasserbetriebe): Liste aller laufenden Ausschreibungen, ebenfalls nach Titel.
 */
export type FoundTender = {
  externalKey: string;
  source: "BUND" | "BERLIN" | "KOOP";
  /** PLANNED = Vorankündigung, noch kein Angebot möglich */
  kind: "OPEN" | "PLANNED";
  title: string;
  buyer: string | null;
  place: string | null;
  /** NUTS-Kennung des Leistungsorts, z. B. DE300 = Berlin */
  region: string | null;
  summary: string | null;
  url: string;
  value: number | null;
  deadline: Date | null;
  publishedAt: Date;
};

const HEADERS = { "User-Agent": "Mozilla/5.0 (compatible; Culinarium-Kueche/1.0)" };

/** Warengruppen: 553 Restaurant/Bewirtung, 555 Kantine/Catering, 15894 fertige Mahlzeiten. */
const FOOD_CPV = /listName="cpv"[^>]*>(?:553\d{5}|555\d{5}|15894\d{3})/;
const FOOD_WORDS =
  /cater|verpfleg|kantin|mensa\b|mittagess|mittagstisch|speise(?!raum)|essens?(?:versorg|liefer|ausgabe)|bewirtung|gastronom|imbiss|b[uü]ffet|cafeteria|fingerfood/i;

/* ---------- Zip lesen (ohne Zusatzpaket) ---------- */

function* zipEntries(zip: Buffer): Generator<{ name: string; read: () => string }> {
  const eocd = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocd < 0) throw new Error("Antwort ist kein Zip");
  const count = zip.readUInt16LE(eocd + 10);
  let pos = zip.readUInt32LE(eocd + 16);
  for (let i = 0; i < count; i++) {
    if (zip.readUInt32LE(pos) !== 0x02014b50) throw new Error("Zip-Verzeichnis beschädigt");
    const method = zip.readUInt16LE(pos + 10);
    const size = zip.readUInt32LE(pos + 20);
    const nameLen = zip.readUInt16LE(pos + 28);
    const next = pos + 46 + nameLen + zip.readUInt16LE(pos + 30) + zip.readUInt16LE(pos + 32);
    const local = zip.readUInt32LE(pos + 42);
    const name = zip.toString("utf8", pos + 46, pos + 46 + nameLen);
    yield {
      name,
      read: () => {
        const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
        const raw = zip.subarray(start, start + size);
        return (method === 0 ? raw : inflateRawSync(raw, { maxOutputLength: 50_000_000 })).toString("utf8");
      },
    };
    pos = next;
  }
}

/* ---------- eForms-XML auswerten ---------- */

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

const first = (xml: string, tag: string): string | null => {
  const m = xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`));
  return m ? decode(m[1]) || null : null;
};
const blocks = (xml: string, tag: string): string[] =>
  xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>[\\s\\S]*?</${tag}>`, "g")) ?? [];

function parseDeadline(block: string): Date | null {
  const day = first(block, "EndDate")?.slice(0, 10);
  if (!day) return null;
  const time = first(block, "EndTime")?.match(/^(\d{2}:\d{2}:\d{2})(?:\.\d+)?(Z|[+-]\d{2}:\d{2})?$/);
  const d = new Date(time ? `${day}T${time[1]}${time[2] ?? "+01:00"}` : `${day}T23:59:00+01:00`);
  return isNaN(d.getTime()) ? null : d;
}

const isOurRegion = (nuts: string) => /^DE[34]/.test(nuts);
/** Berlin 10–14, Potsdam/Umland 14–16 */
const isOurZip = (text: string) => /(?:^|\D)1[0-6]\d{3}(?:\D|$)/.test(text);

/** Liefert null, wenn die Bekanntmachung nichts mit Essen in unserer Gegend zu tun hat. */
export function parseNotice(raw: string, fileName: string, pubDay: string): FoundTender | null {
  if (!FOOD_CPV.test(raw)) return null;
  const xml = raw.replace(/<(\/?)[\w-]+:/g, "<$1");

  const root = xml.match(/<(ContractNotice|PriorInformationNotice|ContractAwardNotice)[\s>]/)?.[1];
  if (!root || root === "ContractAwardNotice") return null;

  const locations = blocks(xml, "RealizedLocation");
  const nuts = locations.flatMap((l) => blocks(l, "CountrySubentityCode").map(decode)).filter(Boolean);
  const cities = locations.map((l) =>
    [first(l, "PostalZone"), first(l, "CityName")].filter(Boolean).join(" ")
  );

  const buyerParty = blocks(xml, "ContractingParty")[0] ?? "";
  const buyerId = first(buyerParty, "ID");
  const org = blocks(xml, "Company").find((c) => buyerId && first(c, "ID") === buyerId) ?? "";
  const buyer = first(org || buyerParty, "Name");
  const buyerNuts = org ? first(org, "CountrySubentityCode") ?? "" : "";

  const ours = nuts.find(isOurRegion) ?? null;
  // Ortsangabe fehlt oder heißt nur „Deutschland": dann zählt der Sitz des Auftraggebers.
  const vague = nuts.every((n) => n.length < 3);
  if (!ours && !cities.some(isOurZip) && !(vague && isOurRegion(buyerNuts))) return null;

  // Hauptteil ohne Lose; Reihenfolge im XML: ProcurementProject steht vor den Losen.
  const project = blocks(xml, "ProcurementProject")[0] ?? "";
  const title = first(project, "Name");
  if (!title) return null;

  const deadlines = blocks(xml, "TenderSubmissionDeadlinePeriod")
    .map(parseDeadline)
    .filter((d): d is Date => !!d)
    .sort((a, b) => a.getTime() - b.getTime());

  const lots = blocks(xml, "ProcurementProjectLot");
  const lotTexts = lots.map((l) => {
    const p = blocks(l, "ProcurementProject")[0] ?? "";
    return [first(p, "Name"), first(p, "Description")].filter(Boolean).join(": ");
  });
  const description = first(project, "Description") ?? "";
  const summary = [description, ...lotTexts.filter((t) => t && !t.includes(description || "\u0000"))]
    .join("\n")
    .trim()
    .slice(0, 4000);

  const amount = (block: string) => Number(first(block, "EstimatedOverallContractAmount") ?? NaN);
  const total = amount(project);
  const lotSum = lots.map(amount).filter((n) => n > 0).reduce((a, b) => a + b, 0);
  const value = total > 0 ? total : lotSum > 0 ? lotSum : null;

  const id = first(xml.replace(/<UBLExtensions>[\s\S]*?<\/UBLExtensions>/, ""), "ID");
  const key = first(xml, "ContractFolderID") || id || fileName.replace(/-\d+\.xml$/, "");
  const uri =
    blocks(xml, "CallForTendersDocumentReference").map((b) => first(b, "URI")).find((u) => u?.startsWith("http")) ??
    [first(xml, "AccessToolsURI")].find((u) => u?.startsWith("http"));

  return {
    externalKey: `bund:${key}`.slice(0, 190),
    source: "BUND",
    kind: root === "ContractNotice" ? "OPEN" : "PLANNED",
    title: title.slice(0, 480),
    buyer: buyer?.slice(0, 190) ?? null,
    place: cities.find(Boolean)?.slice(0, 190) ?? null,
    region: ours ?? (isOurRegion(buyerNuts) ? buyerNuts : null),
    summary: summary || null,
    url: uri ?? `https://oeffentlichevergabe.de/ui/de/search/details?noticeId=${fileName.replace(/\.xml$/, "")}`,
    value,
    deadline: deadlines[0] ?? null,
    publishedAt: new Date(`${pubDay}T12:00:00Z`),
  };
}

export async function fetchBundDay(day: string): Promise<FoundTender[]> {
  const res = await fetch(`https://oeffentlichevergabe.de/api/notice-exports?pubDay=${day}&format=eforms.zip`, {
    headers: HEADERS,
    cache: "no-store",
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) throw new Error(`Bekanntmachungsservice ${day}: HTTP ${res.status}`);
  const zip = Buffer.from(await res.arrayBuffer());
  const found = new Map<string, FoundTender>();
  let n = 0;
  for (const entry of zipEntries(zip)) {
    if (!entry.name.endsWith(".xml")) continue;
    // Der Server soll zwischendurch andere Anfragen beantworten können.
    if (++n % 100 === 0) await new Promise((r) => setImmediate(r));
    const t = parseNotice(entry.read(), entry.name, day);
    if (t) found.set(t.externalKey, t);
  }
  return [...found.values()];
}

/* ---------- Vergabeplattform Berlin ---------- */

/** „05.02.2027, 10:00 Uhr" in deutscher Zeit */
function berlinTime(text: string): Date | null {
  const m = text.match(/(\d{2})\.(\d{2})\.(\d{4})(?:,?\s*(\d{2}):(\d{2}))?/);
  if (!m) return null;
  const guess = new Date(`${m[3]}-${m[2]}-${m[1]}T${m[4] ?? "23"}:${m[5] ?? "59"}:00Z`);
  if (isNaN(guess.getTime())) return null;
  const local = new Date(guess.toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
  const utc = new Date(guess.toLocaleString("en-US", { timeZone: "UTC" }));
  return new Date(guess.getTime() - (local.getTime() - utc.getTime()));
}

export function parseBerlinFeed(rss: string): FoundTender[] {
  return blocks(rss, "item").flatMap((item) => {
    const title = first(item, "title");
    const url = first(item, "link");
    if (!title || !url?.startsWith("http") || !FOOD_WORDS.test(title)) return [];
    const text = first(item, "description") ?? "";
    const online = text.match(/Online seit:\s*([\d.]+)/)?.[1];
    return [
      {
        externalKey: `berlin:${url.split("/").pop()}`.slice(0, 190),
        source: "BERLIN" as const,
        kind: "OPEN" as const,
        title: title.slice(0, 480),
        buyer: null,
        place: text.match(/Ausführungsort:\s*(.+?)\s*Ablauf/)?.[1]?.slice(0, 190) ?? "Berlin",
        region: "DE300",
        summary: null,
        url,
        value: null,
        deadline: berlinTime(text.match(/Angebotsfrist:\s*([\d.]+,?\s*[\d:]*)/)?.[1] ?? ""),
        publishedAt: (online && berlinTime(online)) || new Date(),
      },
    ];
  });
}

export async function fetchBerlin(): Promise<FoundTender[]> {
  const res = await fetch("https://www.berlin.de/vergabeplattform/veroeffentlichungen/bekanntmachungen/feed.rss", {
    headers: HEADERS,
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Vergabeplattform Berlin: HTTP ${res.status}`);
  const rss = await res.text();
  // Ein Umbau der Seite soll auffallen und nicht wie „nichts gefunden" aussehen.
  if (!/<item>/.test(rss)) throw new Error("Vergabeplattform Berlin: keine Einträge im Feed");
  return parseBerlinFeed(rss);
}

/* ---------- Vergabekooperation Berlin ---------- */

const KOOP = "https://vergabekooperation.berlin/NetServer";

export function parseKoopList(html: string): { rows: number; tenders: FoundTender[] } {
  const rows = [...html.matchAll(/<tr class="tableRow[^>]*data-oid="([\w-]+)"[^>]*>([\s\S]*?)<\/tr>/g)];
  const tenders = rows.flatMap(([, oid, row]): FoundTender[] => {
    const [online, title, buyer, , , deadline] = blocks(row, "td").map(decode);
    if (!title || !FOOD_WORDS.test(title)) return [];
    return [
      {
        externalKey: `koop:${oid}`.slice(0, 190),
        source: "KOOP",
        kind: "OPEN",
        title: title.slice(0, 480),
        buyer: buyer?.slice(0, 190) || null,
        place: "Berlin",
        region: "DE300",
        summary: null,
        url: `${KOOP}/PublicationControllerServlet?function=Detail&TOID=${oid}&Category=InvitationToTender`,
        value: null,
        deadline: berlinTime(deadline ?? ""),
        publishedAt: berlinTime(online ?? "") ?? new Date(),
      },
    ];
  });
  return { rows: rows.length, tenders };
}

export async function fetchKoop(): Promise<FoundTender[]> {
  const found: FoundTender[] = [];
  // 50 Einträge je Seite, zurzeit rund 150 laufende Ausschreibungen.
  for (let start = 0; start < 500; start += 50) {
    const res = await fetch(
      `${KOOP}/PublicationSearchControllerServlet?function=SearchPublications&Gesetzesgrundlage=All&Category=InvitationToTender&thContext=publications&Start=${start}`,
      { headers: HEADERS, cache: "no-store", signal: AbortSignal.timeout(30_000) }
    );
    if (!res.ok) throw new Error(`Vergabekooperation Berlin: HTTP ${res.status}`);
    const page = parseKoopList(await res.text());
    if (start === 0 && !page.rows) throw new Error("Vergabekooperation Berlin: keine Einträge in der Liste");
    found.push(...page.tenders);
    if (page.rows < 50) break;
  }
  return found;
}

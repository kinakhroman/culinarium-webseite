import { createHash } from "crypto";
import { zipEntries } from "./zip";

/**
 * Lädt Vergabeunterlagen, die ohne Anmeldung offen stehen. Unterstützt:
 *  - Vergabemarktplatz Brandenburg (ein Zip mit allem)
 *  - Vergabekooperation Berlin (Dateibaum über DataProvider)
 *  - Vergabeplattform Berlin (RIB, Links in der Seite)
 * Die Adresse kommt aus fremden Daten: Es wird nur von den Hosts unten geladen.
 */
export type TenderFile = { name: string; data: Buffer };
export type TenderFiles = { files: TenderFile[]; skipped: string[] };

const HOSTS = [
  "vergabemarktplatz.brandenburg.de",
  "vergabekooperation.berlin",
  "meinauftrag.rib.de",
  "my.vergabeplattform.berlin.de",
];
const READABLE = /\.(pdf|docx?|odt|rtf|xlsx?|txt)$/i;
const MAX_FILES = 25;
const MAX_TOTAL = 25_000_000;
const MAX_ZIP = 80_000_000;

/** Wichtige Dateien zuerst, Standardformulare und Merkblätter zuletzt. */
function rank(name: string): number {
  if (/leistung|vergabeunterlag|aufforderung|bewerbungsbed|eignung|referenz|fragen|antwort|bekanntmachung/i.test(name)) return 0;
  if (/datenschutz|tarif|mindestlohn|frauen|\bilo\b|merkblatt|leitfaden|brosch|sanktion|bietergemein|vertragsstrafe/i.test(name)) return 2;
  return 1;
}

/** Eine Sitzung je Ausschreibung, mit Cookies und Prüfung jeder Weiterleitung. */
function session() {
  const jar = new Map<string, string>();
  const signal = AbortSignal.timeout(45_000);
  return async function load(url: string, init: RequestInit = {}, max = MAX_TOTAL): Promise<Buffer> {
    let target = new URL(url);
    for (let hop = 0; hop < 6; hop++) {
      if (target.protocol !== "https:" || !HOSTS.includes(target.hostname)) throw new Error(`Fremde Adresse: ${target.hostname}`);
      const cookie = [...jar].filter(([k]) => k.startsWith(`${target.hostname} `)).map(([k, v]) => `${k.split(" ")[1]}=${v}`).join("; ");
      const res = await fetch(target, {
        ...init,
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; Culinarium-Kueche/1.0)",
          ...(cookie ? { Cookie: cookie } : {}),
          ...init.headers,
        },
        cache: "no-store",
        redirect: "manual",
        signal,
      });
      for (const c of res.headers.getSetCookie()) {
        const m = c.match(/^([^=;\s]+)=([^;]*)/);
        if (m) jar.set(`${target.hostname} ${m[1]}`, m[2]);
      }
      const next = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && next) {
        await res.body?.cancel();
        target = new URL(next, target);
        continue;
      }
      if (!res.ok || !res.body) throw new Error(`${target.hostname}: HTTP ${res.status}`);
      const parts: Uint8Array[] = [];
      let size = 0;
      for await (const part of res.body as unknown as AsyncIterable<Uint8Array>) {
        size += part.length;
        if (size > max) throw new Error("Datei zu groß");
        parts.push(part);
      }
      return Buffer.concat(parts);
    }
    throw new Error("Zu viele Weiterleitungen");
  };
}
type Load = ReturnType<typeof session>;
type Pending = { name: string; read: () => Buffer | Promise<Buffer> };

const unescapeHtml = (s: string) =>
  s.replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

async function fromBrandenburg(url: URL, load: Load): Promise<Pending[]> {
  const id = url.pathname.match(/\/(?:notice|project)\/([A-Z0-9]+)/i)?.[1];
  if (!id) return [];
  const base = `https://${url.hostname}/VMPSatellite`;
  const page = (await load(`${base}/notice/${id}/documents`)).toString("utf8");
  const zip = page.match(/href="\.\/documents\/archive\/([\w.-]+\.zip)"/i)?.[1];
  if (!zip) return [];
  const data = await load(`${base}/public/company/project/${id}/de/documents/archive/${zip}`, {}, MAX_ZIP);
  return [...zipEntries(data)]
    .filter((e) => !e.name.endsWith("/"))
    .map((e) => ({ name: e.name.split("/").pop() || e.name, read: () => e.read(MAX_TOTAL) }));
}

async function fromKooperation(url: URL, load: Load): Promise<Pending[]> {
  const oid = (url.searchParams.get("TOID") ?? url.searchParams.get("TenderOID"))?.match(/^[\w-]+$/)?.[0];
  if (!oid) return [];
  const base = `https://${url.hostname}/NetServer/`;
  const details = `${base}TenderingProcedureDetails?function=_Details&TenderOID=${oid}&thContext=publications`;
  const page = (await load(details)).toString("utf8");
  const post = async (data: Record<string, string>) =>
    JSON.parse(
      (
        await load(`${base}DataProvider`, {
          method: "POST",
          body: new URLSearchParams(data).toString(),
          headers: { "Content-Type": "application/x-www-form-urlencoded", "X-Requested-With": "XMLHttpRequest", Referer: details },
        })
      ).toString("utf8")
    );
  const headers = { Referer: details };
  const list: Pending[] = [];

  const box = page.match(/zipFileContents"[^>]*data-oid="([^"]+)" data-token="([^"]+)"/);
  if (box) {
    const walk = (x: unknown): void => {
      if (Array.isArray(x)) return x.forEach(walk);
      if (!x || typeof x !== "object") return;
      const f = x as { fileName?: string; encodedName?: string };
      if (f.fileName && f.encodedName) {
        const href = `${base}TenderingProcedureDetails?function=_DownloadTenderDocument&documentOID=${box[1]}&Document=${f.encodedName}`;
        list.push({ name: f.fileName, read: () => load(href, { headers }) });
      } else Object.values(x).forEach(walk);
    };
    walk(await post({ param: "FileTree", oid: box[1], VALIDATION_TOKEN: box[2] }));
  }
  // Antworten auf Bieterfragen hängen an den Nachrichten, sie ändern oft die Anforderungen.
  const messages = [...page.matchAll(/publicMessage"[^>]*data-oid="([^"]+)"/g)].slice(0, 5);
  for (const [, msgOid] of messages) {
    const msg = await post({ param: "PublicMessageDetail", oid: msgOid }).catch(() => null);
    if (msg?.attachmentLink && msg.fileName) {
      const href = new URL(unescapeHtml(msg.attachmentLink), base).href;
      list.push({ name: `Bieterfragen ${msg.fileName}`, read: () => load(href, { headers }) });
    }
  }
  return list;
}

async function fromBerlin(url: URL, load: Load): Promise<Pending[]> {
  const page = (await load(url.href)).toString("utf8").replace(/\\\//g, "/");
  const found = new Map<string, string>();
  for (const [, key, name] of page.matchAll(/remote\/download\.php\?k=([0-9a-f]+)\\?"[^>]*>([^<]+)</g)) {
    if (!found.has(key)) found.set(key, unescapeHtml(name).trim());
  }
  return [...found].map(([key, name]) => ({
    // „Vergabeunterlagen vom … (PDF)" hat keine Dateiendung.
    name: /\(PDF\)$/.test(name) ? `${name.replace(/\s*\(PDF\)$/, "")}.pdf` : name,
    read: () => load(`https://my.vergabeplattform.berlin.de/remote/download.php?k=${key}`),
  }));
}

/** null = Portal wird nicht unterstützt oder zeigt ohne Anmeldung keine Dateien. */
export async function fetchDocuments(rawUrl: string): Promise<TenderFiles | null> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  const load = session();
  const list =
    url.hostname === HOSTS[0]
      ? await fromBrandenburg(url, load)
      : url.hostname === HOSTS[1]
        ? await fromKooperation(url, load)
        : url.hostname === HOSTS[2]
          ? await fromBerlin(url, load)
          : [];
  if (!list.length) return null;

  const files: TenderFile[] = [];
  const skipped: string[] = [];
  const seen = new Set<string>();
  let total = 0;
  for (const p of list.sort((a, b) => rank(a.name) - rank(b.name))) {
    if (!READABLE.test(p.name) || files.length >= MAX_FILES) {
      skipped.push(p.name);
      continue;
    }
    const data = await Promise.resolve().then(p.read).catch(() => null);
    // Statt der Datei kann eine Fehlerseite kommen.
    const broken = !data?.length || (/\.pdf$/i.test(p.name) && !data.subarray(0, 1024).includes("%PDF"));
    // Formulare liegen oft doppelt in mehreren Ordnern.
    const hash = data ? createHash("sha1").update(data).digest("hex") : "";
    if (!broken && seen.has(hash)) continue;
    seen.add(hash);
    if (broken || total + data.length > MAX_TOTAL) skipped.push(p.name);
    else {
      total += data.length;
      files.push({ name: p.name, data });
    }
  }
  if (!files.length) throw new Error("Keine der Dateien ließ sich laden");
  return { files, skipped };
}

/** Was der Küchen-Agent aus den Vergabeunterlagen gelesen hat (als JSON gespeichert). */
export type Demand = "PFLICHT" | "NUR_TEILE" | "WUNSCH" | "NEIN" | "UNKLAR";

export type DocsFacts = {
  summary: string;
  references: { demand: Demand; detail: string; quote: string; source: string };
  experience: { demand: Demand; detail: string };
  turnover: { demand: Demand; detail: string };
  volume: string;
  /** Regelmäßige Essen je Liefertag im kleinsten einzeln anbietbaren Teil; null = Einzeltermine oder unbekannt */
  mealsPerDay: number | null;
  lots: { separate: "JA" | "NEIN" | "KEINE_LOSE" | "UNKLAR"; detail: string };
  duration: string;
  demands: string[];
};

export type DocsResult =
  | { status: "OK"; facts: DocsFacts; files: string[]; skipped: string[] }
  /** Portal unbekannt oder keine Dateien ohne Anmeldung */
  | { status: "CLOSED"; note: string }
  | { status: "FAILED"; note: string; tries: number };

export function parseDocs(json: string | null | undefined): DocsResult | null {
  if (!json) return null;
  try {
    return JSON.parse(json) as DocsResult;
  } catch {
    return null;
  }
}

/** Kurze Zeilen für Mail und Adminbereich. */
export function docsLines(docs: DocsResult | null): string[] {
  if (!docs) return [];
  if (docs.status !== "OK") return [docs.note];
  const f = docs.facts;
  const line = (label: string, text: string) => (text.trim() ? [`${label}: ${text.trim()}`] : []);
  const demand = (d: Demand, detail: string) =>
    d === "NEIN" ? "in den gelesenen Dateien nicht verlangt" : d === "UNKLAR" ? detail || "unklar, bitte nachsehen" : detail;
  return [
    ...line("Referenzen", demand(f.references.demand, f.references.detail)),
    ...line("Erfahrung", f.experience.demand === "NEIN" ? "" : f.experience.detail),
    ...line("Mindestumsatz", f.turnover.demand === "NEIN" ? "" : f.turnover.detail),
    ...line("Umfang", f.volume),
    ...line("Lose", f.lots.separate === "KEINE_LOSE" ? "" : f.lots.detail),
    ...line("Laufzeit", f.duration),
  ];
}

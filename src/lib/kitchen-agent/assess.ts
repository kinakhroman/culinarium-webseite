import type { FoundTender } from "./sources";

/**
 * Passt ein Auftrag zur Küche? Feste Regeln statt KI, damit jede Einstufung
 * nachvollziehbar bleibt. Maßstab (Stand 30.12.2026): 20 bis 25 Essen am Tag,
 * 1 bis 2 Leute, kein Lieferwagen, noch keine Catering-Referenzen.
 * Ändert sich das, hier die Grenzen anpassen.
 */
export const TENDER_RATINGS = { GOOD: "Passt gut", CHECK: "Prüfen", HARD: "Eher zu groß" } as const;
export type TenderRating = keyof typeof TENDER_RATINGS;

/** Darüber braucht es mehr Personal und Referenzen, als die Küche heute hat. */
const MAX_VALUE = 150_000;
/** Berlin, Barnim, Dahme-Spreewald, Märkisch-Oderland, Oder-Spree */
const NEAR = ["DE300", "DE405", "DE406", "DE409", "DE40C"];

const OPERATE = /(?<!liefer- und dienstleistungs|dienstleistungs|liefer)konzession|bewirtschaftung|verpachtung|betrieb (?:der|einer|des) (?:kantine|mensa|cafeteria|betriebsrestaurant)|betreib(?:er|ung)/i;
const MASS = /vollverpflegung|gemeinschaftsunterk|flüchtling|geflüchtet|krankenhaus|klinik|patient|justizvollzug|pflegeheim|messe-?gastronomie/i;
const CHILDREN = /\bkitas?\b|kindertages|kindergart|\bhorte?\b|\bschulen?\b|grundschul|gesamtschul|schul(?:verpfleg|mittag|essen|speis|cater)/i;
/** Mehrere Einrichtungen auf einmal, erkennbar an der Mehrzahl im Titel. */
const MANY_CHILDREN = /\bkitas\b|kindertagesstätten|kindergärten|\bhorte\b|\bschulen\b/i;
const FRAMEWORK = /\brv\b|rahmenver(?:trag|einbarung)/i;
const EXTRAS = /übernachtung|hotel|hostess|automaten|wasserspender|veranstaltungsr[aä]um|eventlocation|tagungsr[aä]um/i;
const EVENT = /cater|buffet|büffet|fingerfood|workshop|tagung|sitzung|veranstaltung|konferenz|empfang|seminar|schulung|bewirtung|mittagess|mittagstisch/i;

export function assessTender(
  t: Pick<FoundTender, "title" | "summary" | "value" | "region">
): { rating: TenderRating; reasons: string[] } {
  const text = `${t.title}\n${t.summary ?? ""}`;
  const reasons: string[] = [];
  let rating: TenderRating = "CHECK";
  const lower = (to: TenderRating, why: string) => {
    reasons.push(why);
    if (to === "HARD" || rating === "GOOD") rating = to;
  };

  if (EVENT.test(t.title) && !EXTRAS.test(t.title) && !CHILDREN.test(t.title) && !MASS.test(t.title)) {
    rating = "GOOD";
    reasons.push("Catering oder Bewirtung für Veranstaltungen, gut planbar");
  }
  if (t.value && t.value > MAX_VALUE) lower("HARD", "Auftragswert über 150.000 €");
  if (OPERATE.test(text)) lower("HARD", "Betrieb einer Kantine oder Fläche vor Ort");
  if (MASS.test(text)) lower("HARD", "Große Mengen, meist auch am Wochenende");
  if (MANY_CHILDREN.test(t.title)) lower("HARD", "Mehrere Kitas oder Schulen auf einmal, deutlich mehr Essen als bisher");
  if (FRAMEWORK.test(t.title)) lower("CHECK", "Rahmenvertrag über längere Zeit, Umfang prüfen");
  if (!t.summary) lower("CHECK", "Umfang und Anforderungen stehen nur in den Unterlagen");
  if (CHILDREN.test(text)) lower("CHECK", "Kita oder Schule: Vorgaben zu Bio, Kostformen und Referenzen prüfen");
  if (EXTRAS.test(text)) lower("CHECK", "Verlangt auch Räume, Übernachtung oder andere Leistungen");
  if (t.region && !NEAR.includes(t.region)) lower("CHECK", "Leistungsort weiter weg, Fahrzeit prüfen");
  if (/referenz/i.test(text)) reasons.push("Referenzen werden verlangt");
  if (/mindest(?:jahres)?umsatz/i.test(text)) reasons.push("Mindestumsatz wird verlangt");
  if (!reasons.length) reasons.push("Zu wenig Angaben, Unterlagen ansehen");
  return { rating, reasons };
}

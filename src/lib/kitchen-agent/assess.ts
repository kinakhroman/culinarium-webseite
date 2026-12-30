import type { FoundTender } from "./sources";
import type { DocsResult } from "./docs-result";

/**
 * Passt ein Auftrag zur Küche? Feste Regeln statt KI, damit jede Einstufung
 * nachvollziehbar bleibt. Maßstab (Stand 30.12.2026): 20 bis 25 Essen am Tag,
 * 1 bis 2 Leute, kein Lieferwagen, noch keine Catering-Referenzen.
 * Ändert sich das, hier die Grenzen anpassen.
 */
export const TENDER_RATINGS = { GOOD: "Passt gut", CHECK: "Prüfen", HARD: "Eher zu groß", NOREF: "Referenzen fehlen" } as const;
export type TenderRating = keyof typeof TENDER_RATINGS;

/** Darüber braucht es mehr Personal und Referenzen, als die Küche heute hat. */
const MAX_VALUE = 150_000;
/** Kita und Schule laufen über Jahre: 150 Essen x 200 Tage x 5 € x 4 Jahre */
const MAX_VALUE_CHILDREN = 600_000;
/** Regelmäßige Essen je Tag. Heute sind es 20 bis 25; Roman würde dafür Leute einstellen (30.12.2026). */
const MAX_MEALS = 150;
/** Auf true stellen, sobald Culinarium eigene Catering-Referenzen vorlegen kann. */
const HAS_REFERENCES = false;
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
  t: Pick<FoundTender, "title" | "summary" | "value" | "region">,
  docs: DocsResult | null = null
): { rating: TenderRating; reasons: string[] } {
  const text = `${t.title}\n${t.summary ?? ""}`;
  const reasons: string[] = [];
  let rating: TenderRating = "CHECK";
  const lower = (to: TenderRating, why: string) => {
    reasons.push(why);
    if (to === "HARD" || rating === "GOOD") rating = to;
  };
  const facts = docs?.status === "OK" ? docs.facts : null;

  if (EVENT.test(t.title) && !EXTRAS.test(t.title) && !CHILDREN.test(t.title) && !MASS.test(t.title)) {
    rating = "GOOD";
    reasons.push("Catering oder Bewirtung für Veranstaltungen, gut planbar");
  }
  const maxValue = CHILDREN.test(text) ? MAX_VALUE_CHILDREN : MAX_VALUE;
  if (t.value && t.value > maxValue) lower("HARD", `Auftragswert über ${maxValue.toLocaleString("de-DE")} €`);
  if (OPERATE.test(text)) lower("HARD", "Betrieb einer Kantine oder Fläche vor Ort");
  if (MASS.test(text)) lower("HARD", "Große Mengen, meist auch am Wochenende");
  // Die Menge steht in den Unterlagen, oft lässt sich ein kleiner Teil einzeln anbieten.
  if (!facts && MANY_CHILDREN.test(t.title)) lower("CHECK", "Mehrere Kitas oder Schulen auf einmal, Menge prüfen");
  if (!facts && FRAMEWORK.test(t.title)) lower("CHECK", "Rahmenvertrag über längere Zeit, Umfang prüfen");
  if (!facts && !t.summary) lower("CHECK", "Umfang und Anforderungen stehen nur in den Unterlagen");
  if (CHILDREN.test(text)) lower("CHECK", "Kita oder Schule: Vorgaben zu Bio, Kostformen und Referenzen prüfen");
  if (EXTRAS.test(text)) lower("CHECK", "Verlangt auch Räume, Übernachtung oder andere Leistungen");
  if (t.region && !NEAR.includes(t.region)) lower("CHECK", "Leistungsort weiter weg, Fahrzeit prüfen");
  if (!facts && /referenz/i.test(text)) reasons.push("Referenzen werden verlangt");
  if (!facts && /mindest(?:jahres)?umsatz/i.test(text)) reasons.push("Mindestumsatz wird verlangt");
  if (facts) {
    if (facts.mealsPerDay && facts.mealsPerDay > MAX_MEALS) lower("HARD", `Rund ${facts.mealsPerDay} Essen am Tag, zu viel für die Küche`);
    if (facts.experience.demand === "PFLICHT") lower("CHECK", "Berufserfahrung wird verlangt");
    if (facts.turnover.demand === "PFLICHT") lower("CHECK", "Mindestumsatz wird verlangt");
    if (facts.references.demand === "NUR_TEILE") lower("CHECK", "Referenzen nur für einen Teil verlangt, übrige Lose prüfen");
    if (facts.references.demand === "UNKLAR") lower("CHECK", "Unklar, ob Referenzen verlangt werden");
    // Zuletzt, damit nichts diese Einstufung wieder anhebt.
    if (facts.references.demand === "PFLICHT" && !HAS_REFERENCES) {
      reasons.unshift("Ohne Referenzen wird das Angebot ausgeschlossen");
      rating = "NOREF";
    }
  }
  if (!reasons.length) reasons.push("Zu wenig Angaben, Unterlagen ansehen");
  return { rating, reasons };
}

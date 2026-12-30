/**
 * Zählung der Kontaktaufnahmen über die Webseite (Anruf, WhatsApp, Formular).
 *
 * Bewusst ohne Cookies und ohne Google-Code: Gespeichert werden nur Tageszahlen
 * je Art, Herkunft und Seite, nie einzelne Besucher, IP-Adressen oder Klick-Kennungen.
 * Wird im Browser und auf dem Server benutzt, deshalb hier keine Server-Importe.
 */
export const CONTACT_KINDS = ["PHONE", "WHATSAPP", "FORM"] as const;
export type ContactKind = (typeof CONTACT_KINDS)[number];

export const CONTACT_SOURCES = ["ADS", "OTHER"] as const;
export type ContactSource = (typeof CONTACT_SOURCES)[number];

/** Nur bekannte Seiten zählen einzeln. So kann niemand die Tabelle mit erfundenen Adressen füllen. */
export const COUNTED_PAGES: Record<string, string> = {
  "/": "Startseite",
  "/baustellen-catering": "Imbisswagen",
  "/baustellen-catering/speisekarte": "Imbisswagen, Speisekarte",
  "/baustellen-catering/ratgeber": "Imbisswagen, Ratgeber",
  "/mittagessen-fuer-firmen": "Büro und Firmen",
  "/kontakt": "Kontakt",
  "/speisekarte": "Speisekarte",
  "/wochenplan": "Wochenplan",
};
export const OTHER_PAGE = "sonstige";

/** Ratgeber-Artikel zählen zusammen, alles Unbekannte als „sonstige“. */
export function countedPage(path: string): string {
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  if (Object.hasOwn(COUNTED_PAGES, clean)) return clean;
  if (clean.startsWith("/baustellen-catering/ratgeber/")) return "/baustellen-catering/ratgeber";
  return OTHER_PAGE;
}

/** Kam der Besuch über eine Google-Anzeige? Die Kennung selbst wird nicht weitergegeben. */
export function sourceFromSearch(search: string): ContactSource {
  const p = new URLSearchParams(search);
  const paid = p.get("utm_source") === "google" && p.get("utm_medium") === "cpc";
  return paid || p.has("gclid") || p.has("gbraid") || p.has("wbraid") ? "ADS" : "OTHER";
}

export function kindFromHref(href: string): ContactKind | null {
  if (href.startsWith("tel:")) return "PHONE";
  if (href.startsWith("https://wa.me/")) return "WHATSAPP";
  return null;
}

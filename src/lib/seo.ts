import { SOCIAL_LINKS } from "@/lib/constants";
import { CLOSED_DAYS } from "@/lib/closure";

/** Die eine Adresse der Webseite (ohne www, ohne Schrägstrich am Ende). */
export const SITE_URL = "https://culinarium-berlin.de";

export const SITE_TITLE = "Mittagstisch Berlin-Karlshorst | Culinarium am Biesenhorst";
export const SITE_DESCRIPTION =
  "Kantine in Berlin-Karlshorst: jeden Werktag frisch gekochtes Mittagessen ab 6,90 €. Wochenplan ansehen, online bestellen, abholen oder liefern lassen. Mo–Fr 6–14 Uhr.";

/**
 * Angaben zum Betrieb für Google (schema.org/Restaurant). Daraus entstehen der
 * Firmeneintrag in der Suche und die Anzeige von Adresse und Öffnungszeiten.
 * Ändern sich Adresse, Telefon oder Zeiten: hier UND auf der Startseite anpassen.
 */
export const RESTAURANT_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "@id": `${SITE_URL}/#restaurant`,
  name: "Culinarium am Biesenhorst",
  description: SITE_DESCRIPTION,
  url: SITE_URL,
  telephone: "+493056553364",
  email: "info@culinarium-berlin.de",
  image: `${SITE_URL}/images/menu/hero-bright.png`,
  logo: `${SITE_URL}/images/logo-emblem.png`,
  priceRange: "€",
  servesCuisine: ["Deutsche Küche", "Hausmannskost", "Mittagstisch"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Am alten Flugplatz 100",
    postalCode: "10318",
    addressLocality: "Berlin",
    addressRegion: "Berlin",
    addressCountry: "DE",
  },
  areaServed: "Berlin-Karlshorst",
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "06:00",
      closes: "14:00",
    },
  ],
  // Gleiche Uhrzeit für opens und closes heißt laut Google: ganztägig geschlossen.
  specialOpeningHoursSpecification: CLOSED_DAYS.map((day) => ({
    "@type": "OpeningHoursSpecification",
    validFrom: day,
    validThrough: day,
    opens: "00:00",
    closes: "00:00",
  })),
  menu: `${SITE_URL}/speisekarte`,
  hasMenu: `${SITE_URL}/wochenplan`,
  potentialAction: {
    "@type": "OrderAction",
    target: `${SITE_URL}/bestellen`,
  },
  sameAs: [SOCIAL_LINKS.instagram, SOCIAL_LINKS.facebook],
};

/** JSON-LD sicher als Text ausgeben (kein „<" im Skript-Inhalt). */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

import { SITE_URL } from "@/lib/seo";

/**
 * Alle Angaben zum Catering an einer Stelle: Kontakt, Preise, Sets, Gebiet.
 * Ändert sich ein Preis, reicht die Änderung hier; Seiten und die
 * Daten für Google ziehen nach.
 */
export const PHONE_DISPLAY = "030 56553364";
export const PHONE_TEL = "+493056553364";
/** WhatsApp-Nummer im wa.me-Format (ohne + und ohne führende 0) */
export const WHATSAPP = "4915208701105";

export function whatsappLink(text: string): string {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export const CATERING_PATHS = {
  baustelle: "/baustellen-catering",
  karte: "/baustellen-catering/speisekarte",
  ratgeber: "/baustellen-catering/ratgeber",
  firmen: "/mittagessen-fuer-firmen",
} as const;

export const CATERING_NAV = [
  { label: "Imbisswagen", href: CATERING_PATHS.baustelle },
  { label: "Büro und Firmen", href: CATERING_PATHS.firmen },
  { label: "Speisekarte", href: CATERING_PATHS.karte },
  { label: "Ratgeber", href: CATERING_PATHS.ratgeber },
];

/** Richtpreis für ein warmes Mittagessen am Wagen, inkl. MwSt. */
export const WARM_MEAL_PRICE = 6;

/**
 * Buffet für Firmen, alle Beträge netto: Grundpreis je Auftrag plus Preis je Person.
 * Dieselben Preise stehen auf dem Handzettel (druck/firmen-catering/erstellen.cjs).
 */
export const BUFFET = { minPeople: 15, basePrice: 170, perPerson: 10 } as const;

export function buffetPrice(people: number): number {
  return BUFFET.basePrice + BUFFET.perPerson * people;
}

export type CateringItem = { name: string; price: number; img: string; tag?: string };
export type CateringSet = { name: string; items: string; price: number; old: number; img: string };

export const SETS: CateringSet[] = [
  { name: "Frühstücks-Menü", items: "Bauernfrühstück + Kaffee + Softdrink", price: 7, old: 8.5, img: "/images/catering/set-fruehstueck.png" },
  { name: "Burger-Menü", items: "Burger + Pommes + Softdrink", price: 7.5, old: 9, img: "/images/catering/set-burger.png" },
  { name: "Currywurst-Menü", items: "Currywurst mit Pommes + Softdrink", price: 5, old: 5.5, img: "/images/catering/set-currywurst.png" },
  { name: "Würstchen-Menü", items: "Pommes mit Würstchen + Softdrink", price: 4.5, old: 5, img: "/images/catering/set-wuerstchen.png" },
  { name: "Snack-Menü", items: "Bulette mit Schrippe + Kaffee", price: 3.9, old: 4.5, img: "/images/catering/set-snack.png" },
  { name: "Würstchen-Snack", items: "Würstchen + Softdrink", price: 3, old: 3.5, img: "/images/catering/set-wuerstchen-snack.png" },
];

/** Einzelpreise für die kurze Preisliste auf der Hauptseite. */
export const SNACKS: { name: string; price: number }[] = [
  { name: "Belegtes Brötchen", price: 1.5 },
  { name: "Bulette mit Schrippe", price: 2.5 },
  { name: "Würstchen", price: 2 },
  { name: "Pommes", price: 2.5 },
  { name: "Pommes mit Würstchen", price: 3.5 },
  { name: "Currywurst mit Pommes", price: 4 },
  { name: "Burger", price: 5 },
  { name: "Bauernfrühstück", price: 5 },
  { name: "Caffè to go „Aroma Crema“", price: 2 },
  { name: "Softdrink (Cola oder Fanta)", price: 1.5 },
];

/** Die zwölf Berliner Bezirke; die nahe gelegenen stehen vorn. */
export const BERLIN_DISTRICTS = [
  "Lichtenberg", "Treptow-Köpenick", "Marzahn-Hellersdorf", "Friedrichshain-Kreuzberg",
  "Pankow", "Mitte", "Neukölln", "Tempelhof-Schöneberg", "Reinickendorf",
  "Charlottenburg-Wilmersdorf", "Steglitz-Zehlendorf", "Spandau",
];

export type Faq = { q: string; a: string };

export function faqJsonLd(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(({ name, path }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  };
}

export function serviceJsonLd(input: {
  name: string;
  serviceType: string;
  description: string;
  path: string;
  image: string;
  offers?: { name: string; description?: string; price: number }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}${input.path}#angebot`,
    name: input.name,
    serviceType: input.serviceType,
    description: input.description,
    url: `${SITE_URL}${input.path}`,
    image: `${SITE_URL}${input.image}`,
    provider: { "@id": `${SITE_URL}/#restaurant` },
    areaServed: [
      { "@type": "City", name: "Berlin" },
      { "@type": "State", name: "Brandenburg" },
    ],
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: `${SITE_URL}${input.path}#anfrage`,
      servicePhone: { "@type": "ContactPoint", telephone: PHONE_TEL, contactType: "sales", availableLanguage: "de" },
    },
    ...(input.offers
      ? {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: `${input.name}: Richtpreise`,
            itemListElement: input.offers.map((o) => ({
              "@type": "Offer",
              price: o.price.toFixed(2),
              priceCurrency: "EUR",
              itemOffered: { "@type": "MenuItem", name: o.name, ...(o.description ? { description: o.description } : {}) },
            })),
          },
        }
      : {}),
  };
}

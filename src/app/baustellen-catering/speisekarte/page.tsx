import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { CateringShell } from "@/components/catering/shell";
import { H2, JsonLd } from "@/components/catering/blocks";
import { CATERING_PATHS, PHONE_DISPLAY, PHONE_TEL, SETS, breadcrumbJsonLd, type CateringItem } from "@/lib/catering";
import { cateringMetadata } from "@/lib/catering-metadata";
import { SITE_URL } from "@/lib/seo";
import { formatCurrency } from "@/lib/utils";

const INQUIRY = `${CATERING_PATHS.baustelle}#anfrage`;

export const metadata = cateringMetadata({
  title: "Speisekarte Baustellen-Catering Berlin mit Preisen | Culinarium",
  description:
    "Preise für die Baustelle: belegtes Brötchen 1,50 €, Currywurst mit Pommes 4 €, warmes Mittagessen 6 €, Sets ab 3 €. Geliefert in Berlin und Brandenburg.",
  image: "/images/catering/set-burger.png",
  imageAlt: "Burger mit Pommes und Softdrink auf einem Holztisch vor einem Gerüst",
});

type Group = { id: string; label: string; sub: string; items: CateringItem[] };

const GROUPS: Group[] = [
  {
    id: "fruehstueck",
    label: "Frühstück & Kaffee",
    sub: "Für den Start in den Tag, ab 1,50 €.",
    items: [
      { name: "Caffè to go „Aroma Crema“", price: 2, img: "/images/catering/kaffee-to-go.png" },
      { name: "Belegtes Brötchen", price: 1.5, img: "/images/catering/belegtes-broetchen.png" },
      { name: "Bauernfrühstück", price: 5, img: "/images/catering/bauernfruehstueck.png" },
    ],
  },
  {
    id: "snacks",
    label: "Snacks & Fastfood",
    sub: "Deftig und schnell gegessen, auch am Imbisswagen.",
    items: [
      { name: "Bulette mit Schrippe", price: 2.5, img: "/images/catering/bulette.png" },
      { name: "Würstchen", price: 2, img: "/images/catering/wuerstchen.png" },
      { name: "Pommes", price: 2.5, img: "/images/catering/pommes.png" },
      { name: "Pommes mit Würstchen", price: 3.5, img: "/images/catering/pommes-wuerstchen.png" },
      { name: "Currywurst", price: 3, img: "/images/catering/currywurst.png" },
      { name: "Currywurst mit Pommes", price: 4, img: "/images/catering/currywurst-pommes.png" },
      { name: "Burger", price: 5, img: "/images/catering/burger.png" },
    ],
  },
  {
    id: "warm",
    label: "Warme Mittagsküche",
    sub: "Warm auf die Baustelle geliefert. Was es am Tag gibt, wechselt und wird vorher abgesprochen.",
    items: [
      { name: "Schnitzel mit Pommes", price: 6, img: "/images/catering/schnitzel.png" },
      { name: "Gulasch mit Kartoffeln", price: 6, img: "/images/catering/gulasch.png" },
      { name: "Königsberger Klopse", price: 6, img: "/images/catering/klopse.png" },
      { name: "Frikadellen mit Kartoffelsalat", price: 6, img: "/images/menu/frikadellen-mit-kartoffelsalat.png" },
      { name: "Bratwurst mit Sauerkraut", price: 6, img: "/images/menu/bratwurst-mit-sauerkraut.png" },
      { name: "Spaghetti Bolognese", price: 6, img: "/images/menu/spaghetti-bolognese.png" },
      { name: "Gemüse-Curry mit Reis", price: 6, img: "/images/menu/gemuese-curry.png", tag: "vegetarisch" },
      { name: "Soljanka (Teller)", price: 4.5, img: "/images/menu/soljanka.png" },
    ],
  },
  {
    id: "getraenke",
    label: "Getränke",
    sub: "Zum Essen dazubestellen.",
    items: [
      { name: "Softdrink (Cola / Fanta)", price: 1.5, img: "/images/catering/softdrink.png" },
      { name: "Apfelschorle", price: 1.5, img: "/images/menu/apfelschorle.png" },
      { name: "Mineralwasser", price: 1, img: "/images/menu/mineralwasser.png" },
      { name: "Kaffee", price: 2, img: "/images/menu/kaffee.png" },
    ],
  },
];

const MENU_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Menu",
  name: "Speisekarte Baustellen-Catering",
  url: `${SITE_URL}${CATERING_PATHS.karte}`,
  inLanguage: "de",
  provider: { "@id": `${SITE_URL}/#restaurant` },
  hasMenuSection: [
    { label: "Menüs und Sets", items: SETS.map((s) => ({ name: s.name, price: s.price, text: s.items })) },
    ...GROUPS.map((g) => ({ label: g.label, items: g.items.map((i) => ({ name: i.name, price: i.price, text: undefined })) })),
  ].map((section) => ({
    "@type": "MenuSection",
    name: section.label,
    hasMenuItem: section.items.map((i) => ({
      "@type": "MenuItem",
      name: i.name,
      ...(i.text ? { description: i.text } : {}),
      offers: { "@type": "Offer", price: i.price.toFixed(2), priceCurrency: "EUR" },
    })),
  })),
};

export default function CateringSpeisekartePage() {
  return (
    <CateringShell inquiryHref={INQUIRY}>
        <JsonLd
          data={[
            MENU_JSON_LD,
            breadcrumbJsonLd([
              { name: "Startseite", path: "" },
              { name: "Baustellen-Catering", path: CATERING_PATHS.baustelle },
              { name: "Speisekarte", path: CATERING_PATHS.karte },
            ]),
          ]}
        />
        {/* ===== Einstieg mit Sprungmarken ===== */}
        <section className="c-wrap pt-10 md:pt-14 pb-12 md:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6">
            <h1 className="lg:col-span-7 font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900">
              Speisekarte für die Baustelle
            </h1>
            <p className="lg:col-span-5 text-lg md:text-xl leading-relaxed text-neutral-700 lg:pt-2">
              Kaffee und Brötchen am Morgen, Currywurst und Burger in der Pause, dazu warme Gerichte wie in der
              Kantine. Wir liefern in Berlin und Brandenburg.
            </p>
          </div>
          <nav className="mt-10 flex flex-wrap gap-x-8 gap-y-1 border-t border-neutral-300 pt-4" aria-label="Abschnitte der Speisekarte">
            <a href="#sets" className="py-2 text-base text-neutral-900">
              <span className="c-link">Menüs &amp; Sets</span>
            </a>
            {GROUPS.map(({ id, label }) => (
              <a key={id} href={`#${id}`} className="py-2 text-base text-neutral-900">
                <span className="c-link">{label}</span>
              </a>
            ))}
          </nav>
        </section>

        {/* ===== Menüs & Sets ===== */}
        <section id="sets" className="scroll-mt-24 bg-warm-100 py-16 md:py-24">
          <div className="c-wrap">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
              <h2 className={H2}>Menüs und Sets</h2>
              <p className="text-base text-neutral-700 max-w-sm">
                Im Set ist alles günstiger als einzeln bestellt.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
              {SETS.map(({ name, items, price, old, img }) => (
                <div key={name}>
                  <div className="c-photo aspect-[4/3]">
                    <Image
                      src={img}
                      alt={items}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 384px"
                      className="object-cover"
                    />
                  </div>
                  <h3 className="font-heading text-[22px] md:text-2xl leading-snug text-neutral-900 mt-5">{name}</h3>
                  <p className="text-base text-neutral-700 mt-1">{items}</p>
                  <p className="mt-3 flex items-baseline gap-3 tabular-nums">
                    <span className="text-xl font-medium text-primary">{formatCurrency(price)}</span>
                    <span className="text-base text-neutral-600">
                      <span className="sr-only">statt einzeln </span>
                      <s>{formatCurrency(old)}</s>
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Kategorien ===== */}
        {GROUPS.map(({ id, label, sub, items }) => (
          <section key={id} id={id} className="scroll-mt-24 py-16 md:py-24 even:bg-warm-100">
            <div className="c-wrap">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
                <h2 className={H2}>
                  {label}
                </h2>
                <p className="text-base text-neutral-700 max-w-sm">{sub}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 md:gap-x-6 gap-y-10">
                {items.map(({ name, price, img, tag }) => (
                  <div key={name}>
                    <div className="c-photo aspect-[4/3]">
                      <Image
                        src={img}
                        alt={name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 282px"
                        className="object-cover"
                      />
                    </div>
                    <h3 className="font-sans text-base md:text-lg font-medium leading-snug tracking-normal text-neutral-900 mt-4">
                      {name}
                    </h3>
                    <p className="text-base tabular-nums text-neutral-700 mt-1">
                      {formatCurrency(price)}
                      {tag && <span className="text-accent"> · {tag}</span>}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ))}

        {/* ===== Schluss: das eine Markenband ===== */}
        <section className="bg-brand py-20 md:py-28">
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8 lg:items-end">
            <h2 className="lg:col-span-7 font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-warm-50">
              Angebot für Ihre Baustelle
            </h2>
            <div className="lg:col-span-5">
              <p className="text-lg leading-relaxed text-warm-100">
                Schreiben Sie uns, wie viele Leute Sie sind und wo gebaut wird. Sie bekommen einen Preis und eine
                feste Lieferzeit, abgerechnet wird über eine Sammelrechnung.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-x-6 gap-y-3">
                <Link href={INQUIRY} className="c-btn c-btn--light">
                  Bedarf anfragen
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <a href={`tel:${PHONE_TEL}`} className="py-2 text-base text-warm-50">
                  <span className="c-link">{PHONE_DISPLAY}</span>
                </a>
              </div>
              <p className="mt-6 text-sm text-warm-100">
                Richtpreise inkl. MwSt. Mengenrabatte stimmen wir einzeln mit Ihnen ab. Allergene nennen wir Ihnen
                vor der Bestellung am Telefon.
              </p>
            </div>
          </div>
        </section>
    </CateringShell>
  );
}

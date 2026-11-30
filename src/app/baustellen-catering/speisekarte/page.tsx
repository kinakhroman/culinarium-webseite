import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Coffee, Flame, UtensilsCrossed, CupSoda } from "lucide-react";
import { Footer } from "@/components/layout/footer";

const PHONE_DISPLAY = "030 56553364";
const PHONE_TEL = "+493056553364";

export const metadata: Metadata = {
  title: {
    absolute: "Speisekarte Baustellen-Catering | Culinarium am Bau",
  },
  description:
    "Die komplette Auswahl für die Baustelle: Frühstück, Snacks & Fastfood, warme Mittagsküche wie in der Kantine und Getränke – deftig, schnell und preiswert geliefert.",
};

type Item = { name: string; price: string; img: string; tag?: string };
type Group = { id: string; label: string; title: string; sub: string; icon: typeof Coffee; items: Item[] };
type SetItem = { name: string; items: string; price: string; old: string; img: string };

const SETS: SetItem[] = [
  { name: "Frühstücks-Menü", items: "Bauernfrühstück + Kaffee + Softdrink", price: "7,00 €", old: "8,50 €", img: "/images/catering/set-fruehstueck.png" },
  { name: "Burger-Menü", items: "Burger + Pommes + Softdrink", price: "7,50 €", old: "9,00 €", img: "/images/catering/set-burger.png" },
  { name: "Currywurst-Menü", items: "Currywurst mit Pommes + Softdrink", price: "5,00 €", old: "5,50 €", img: "/images/catering/set-currywurst.png" },
  { name: "Würstchen-Menü", items: "Pommes mit Würstchen + Softdrink", price: "4,50 €", old: "5,00 €", img: "/images/catering/set-wuerstchen.png" },
  { name: "Snack-Menü", items: "Bulette mit Schrippe + Kaffee", price: "3,90 €", old: "4,50 €", img: "/images/catering/set-snack.png" },
  { name: "Würstchen-Snack", items: "Würstchen + Softdrink", price: "3,00 €", old: "3,50 €", img: "/images/catering/set-wuerstchen-snack.png" },
];

const GROUPS: Group[] = [
  {
    id: "fruehstueck",
    label: "Frühstück & Kaffee",
    title: "Guter Start in den Tag",
    sub: "Damit auf der Baustelle keiner mit leerem Magen anfangen muss.",
    icon: Coffee,
    items: [
      { name: "Caffè to go „Aroma Crema“", price: "2,00 €", img: "/images/catering/kaffee-to-go.png" },
      { name: "Belegtes Brötchen", price: "1,50 €", img: "/images/catering/belegtes-broetchen.png" },
      { name: "Bauernfrühstück", price: "5,00 €", img: "/images/catering/bauernfruehstueck.png" },
    ],
  },
  {
    id: "snacks",
    label: "Snacks & Fastfood",
    title: "Deftig, schnell & preiswert",
    sub: "Die schnelle Stärkung für zwischendurch – direkt vom Wagen aufs Gerüst.",
    icon: Flame,
    items: [
      { name: "Bulette mit Schrippe", price: "2,50 €", img: "/images/catering/bulette.png" },
      { name: "Würstchen", price: "2,00 €", img: "/images/catering/wuerstchen.png" },
      { name: "Pommes", price: "2,50 €", img: "/images/catering/pommes.png" },
      { name: "Pommes mit Würstchen", price: "3,50 €", img: "/images/catering/pommes-wuerstchen.png" },
      { name: "Currywurst", price: "3,00 €", img: "/images/catering/currywurst.png" },
      { name: "Currywurst mit Pommes", price: "4,00 €", img: "/images/catering/currywurst-pommes.png" },
      { name: "Burger", price: "5,00 €", img: "/images/catering/burger.png" },
    ],
  },
  {
    id: "warm",
    label: "Warme Mittagsküche",
    title: "Wie in der Kantine – 6,00 €",
    sub: "Vollwertige, täglich wechselnde Gerichte, warm auf die Baustelle geliefert. Auswahl je nach Tageskarte.",
    icon: UtensilsCrossed,
    items: [
      { name: "Wiener Schnitzel mit Pommes", price: "6,00 €", img: "/images/catering/schnitzel.png" },
      { name: "Gulasch mit Kartoffeln", price: "6,00 €", img: "/images/catering/gulasch.png" },
      { name: "Königsberger Klopse", price: "6,00 €", img: "/images/catering/klopse.png" },
      { name: "Frikadellen mit Kartoffelsalat", price: "6,00 €", img: "/images/menu/frikadellen-mit-kartoffelsalat.png" },
      { name: "Bratwurst mit Sauerkraut", price: "6,00 €", img: "/images/menu/bratwurst-mit-sauerkraut.png" },
      { name: "Spaghetti Bolognese", price: "6,00 €", img: "/images/menu/spaghetti-bolognese.png" },
      { name: "Gemüse-Curry mit Reis", price: "6,00 €", img: "/images/menu/gemuese-curry.png", tag: "vegetarisch" },
      { name: "Soljanka (Teller)", price: "4,50 €", img: "/images/menu/soljanka.png" },
    ],
  },
  {
    id: "getraenke",
    label: "Getränke",
    title: "Was zum Runterspülen",
    sub: "Kalt und gut gekühlt – passend zum Essen mitbestellt.",
    icon: CupSoda,
    items: [
      { name: "Softdrink (Cola / Fanta)", price: "1,50 €", img: "/images/catering/softdrink.png" },
      { name: "Apfelschorle", price: "1,50 €", img: "/images/menu/apfelschorle.png" },
      { name: "Mineralwasser", price: "1,00 €", img: "/images/menu/mineralwasser.png" },
      { name: "Kaffee", price: "2,00 €", img: "/images/menu/kaffee.png" },
    ],
  },
];

const H2 = "font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900";

export default function CateringSpeisekartePage() {
  return (
    <div className="bg-warm-50 text-neutral-900">
      {/* ===== Kopf: wie auf der Catering-Seite ===== */}
      <header className="sticky top-0 z-50 bg-warm-50 border-b border-neutral-200">
        <div className="c-wrap flex items-center justify-between h-16 md:h-[72px]">
          <Link href="/" className="flex items-center gap-3 shrink-0" aria-label="Culinarium, zur Startseite">
            <Image
              src="/images/logo-emblem.png"
              alt=""
              width={44}
              height={44}
              className="w-10 h-10 md:w-11 md:h-11 object-contain"
            />
            <span className="flex flex-col leading-none">
              <span className="font-heading text-[22px] md:text-2xl font-medium text-neutral-900 tracking-tight">
                Culinarium
              </span>
              <span className="text-[11px] text-neutral-500 mt-1">am Bau</span>
            </span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-6">
            <a href={`tel:${PHONE_TEL}`} className="hidden sm:block py-3 text-[15px] text-neutral-900">
              <span className="c-link">{PHONE_DISPLAY}</span>
            </a>
            <Link href="/baustellen-catering#anfrage" className="c-btn">
              <span className="sm:hidden">Anfragen</span>
              <span className="hidden sm:inline">Bedarf anfragen</span>
            </Link>
          </div>
        </div>
      </header>

      <main id="inhalt">
        {/* ===== Einstieg mit Sprungmarken ===== */}
        <section className="c-wrap pt-10 md:pt-14 pb-12 md:pb-16">
          <Link href="/baustellen-catering" className="inline-flex items-center gap-2 text-base text-neutral-900 py-2">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            <span className="c-link">Zurück zum Baustellen-Catering</span>
          </Link>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6 mt-6">
            <h1 className="lg:col-span-7 font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900">
              Speisekarte für die Baustelle
            </h1>
            <p className="lg:col-span-5 text-lg md:text-xl leading-relaxed text-neutral-700 lg:pt-2">
              Von Kaffee &amp; Brötchen morgens über Currywurst &amp; Burger mittags bis zur warmen
              Kantinenküche – alles frisch zubereitet und direkt zu euch geliefert.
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
              <h2 className={H2}>Menüs und Sets: im Set sparen</h2>
              <p className="text-base text-neutral-700 max-w-sm">
                Beliebte Kombinationen – immer günstiger als einzeln. Ideal für die Sammelbestellung der ganzen
                Kolonne.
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
                    <span className="text-xl font-medium text-primary">{price}</span>
                    <span className="text-base text-neutral-600">
                      <span className="sr-only">statt einzeln </span>
                      <s>{old}</s>
                    </span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Kategorien ===== */}
        {GROUPS.map(({ id, label, title, sub, items }) => (
          <section key={id} id={id} className="scroll-mt-24 py-16 md:py-24 even:bg-warm-100">
            <div className="c-wrap">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
                <h2 className={H2}>
                  {label}: {title}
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
                      {price}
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
              Hunger gemacht? Dann fragt uns an.
            </h2>
            <div className="lg:col-span-5">
              <p className="text-lg leading-relaxed text-warm-100">
                Sagt uns, wie viele ihr seid und wo gebaut wird – wir machen euch ein faires Angebot mit
                Sammelbestellung und Sammelrechnung.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-x-6 gap-y-3">
                <Link href="/baustellen-catering#anfrage" className="c-btn c-btn--light">
                  Bedarf anfragen
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <a href={`tel:${PHONE_TEL}`} className="py-2 text-base text-warm-50">
                  <span className="c-link">{PHONE_DISPLAY}</span>
                </a>
              </div>
              <p className="mt-6 text-sm text-warm-100">
                Richtpreise inkl. MwSt. – finale Preise, Mengen &amp; Mengenrabatte stimmen wir individuell mit
                euch ab.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

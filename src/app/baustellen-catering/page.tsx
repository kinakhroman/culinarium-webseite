import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { CateringInquiryForm } from "@/components/catering/inquiry-form";
import { Footer } from "@/components/layout/footer";

// ---- Kontaktdaten (bei Bedarf anpassen) ----
const PHONE_DISPLAY = "030 56553364";
const PHONE_TEL = "+493056553364";
// WhatsApp-Mobilnummer (ohne + und ohne führende 0, im wa.me-Format)
const WHATSAPP = "4915208701105";
const WHATSAPP_TEXT = encodeURIComponent(
  "Hallo Culinarium, wir interessieren uns für die Baustellen-Belieferung."
);

export const metadata: Metadata = {
  title: {
    absolute: "Baustellen-Catering Berlin & Brandenburg | Culinarium am Bau",
  },
  description:
    "Culinarium liefert warmes Mittagessen direkt auf Ihre Baustelle: frisch gekocht, vorbestellt, pünktlich geliefert. Bulette, Bratwurst & wechselnde Gerichte – Sammelbestellung & Sammelrechnung für Bauunternehmen im Raum Berlin/Brandenburg.",
  openGraph: {
    title: "Baustellen-Catering Berlin & Brandenburg | Culinarium am Bau",
    description: "Warmes Mittagessen direkt auf Ihre Baustelle – frisch gekocht, pünktlich geliefert.",
    type: "website",
    locale: "de_DE",
  },
};

const FACTS = [
  "Lieferung bis vor Ort",
  "Vorbestellung bis 16 Uhr",
  "Eine Sammelrechnung",
  "Immer eine vegetarische Option",
];

const PROBLEMS = [
  {
    bad: "Kein Imbiss, kein Bäcker, kein Supermarkt in der Nähe.",
    good: "Wir liefern warmes Essen direkt bis ans Baustellentor.",
  },
  {
    bad: "Lange Wege in der Pause kosten Zeit und Nerven.",
    good: "Feste Lieferzeit – Sie machen weiter, das Essen kommt.",
  },
  {
    bad: "Jeder organisiert sich selbst, kalte Stullen, mäßige Laune.",
    good: "Ein Polier bestellt für alle – frisch, warm, deftig.",
  },
];

const STEPS = [
  {
    title: "Vorbestellen",
    text: "Bis 16:00 Uhr für den nächsten Tag – per Anruf, WhatsApp oder online.",
  },
  {
    title: "Frisch gekocht",
    text: "Morgens in unserer Großküche – genau die bestellte Menge, nichts wird verschwendet.",
  },
  {
    title: "Pünktlich geliefert",
    text: "Warm und zur festen Zeit direkt an Ihre Baustelle, bis ans Tor.",
  },
  {
    title: "Einfach abrechnen",
    text: "Pro Essen, als Sammelrechnung an die Firma oder als Mittagessen-Abo.",
  },
];

const FOOD_POINTS = [
  "Wechselnder Wochenplan – nie zweimal dasselbe.",
  "Große, sättigende Portionen für körperliche Arbeit.",
  "Vegetarisch, halal oder ohne Schwein auf Wunsch.",
];

const WEEK = [
  { day: "Montag", dish: "Gulasch mit Kartoffeln", veg: "Gemüse-Curry mit Reis", img: "/images/catering/gulasch.png" },
  { day: "Dienstag", dish: "Schnitzel mit Pommes", veg: "Käsespätzle", img: "/images/catering/schnitzel.png" },
  { day: "Mittwoch", dish: "Bulette mit Püree", veg: "Linseneintopf", img: "/images/catering/bulette.png" },
  { day: "Donnerstag", dish: "Königsberger Klopse", veg: "Gefüllte Paprika", img: "/images/catering/klopse.png" },
  { day: "Freitag", dish: "Currywurst mit Pommes", veg: "Falafel-Bowl", img: "/images/catering/currywurst.png" },
];

const SNACKS = [
  { name: "Caffè to go „Aroma Crema“", price: "2,00 €", img: "/images/catering/kaffee-to-go.png" },
  { name: "Softdrink (Cola / Fanta)", price: "1,50 €", img: "/images/catering/softdrink.png" },
  { name: "Belegtes Brötchen", price: "1,50 €", img: "/images/catering/belegtes-broetchen.png" },
  { name: "Bulette mit Schrippe", price: "2,50 €", img: "/images/catering/bulette.png" },
  { name: "Würstchen", price: "2,00 €", img: "/images/catering/wuerstchen.png" },
  { name: "Pommes", price: "2,50 €", img: "/images/catering/pommes.png" },
  { name: "Pommes mit Würstchen", price: "3,50 €", img: "/images/catering/pommes-wuerstchen.png" },
  { name: "Currywurst mit Pommes", price: "4,00 €", img: "/images/catering/currywurst-pommes.png" },
  { name: "Burger", price: "5,00 €", img: "/images/catering/burger.png" },
  { name: "Bauernfrühstück", price: "5,00 €", img: "/images/catering/bauernfruehstueck.png" },
];

const SETS = [
  { name: "Frühstücks-Menü", items: "Bauernfrühstück + Kaffee + Softdrink", price: "7,00 €", old: "8,50 €", img: "/images/catering/set-fruehstueck.png" },
  { name: "Burger-Menü", items: "Burger + Pommes + Softdrink", price: "7,50 €", old: "9,00 €", img: "/images/catering/set-burger.png" },
  { name: "Currywurst-Menü", items: "Currywurst mit Pommes + Softdrink", price: "5,00 €", old: "5,50 €", img: "/images/catering/set-currywurst.png" },
  { name: "Würstchen-Menü", items: "Pommes mit Würstchen + Softdrink", price: "4,50 €", old: "5,00 €", img: "/images/catering/set-wuerstchen.png" },
  { name: "Snack-Menü", items: "Bulette mit Schrippe + Kaffee", price: "3,90 €", old: "4,50 €", img: "/images/catering/set-snack.png" },
  { name: "Würstchen-Snack", items: "Würstchen + Softdrink", price: "3,00 €", old: "3,50 €", img: "/images/catering/set-wuerstchen-snack.png" },
];

const AUDIENCES = [
  {
    title: "Bauunternehmen",
    points: [
      "Eine Lieferung für mehrere Baustellen – wir koordinieren das.",
      "Am Monatsende eine Rechnung. Kein Belegchaos.",
      "Auf Wunsch ein festes Mittagessen-Abo zum fairen Preis.",
      "Leute, die satt sind und nicht hungrig durch den Nachmittag müssen.",
    ],
  },
  {
    title: "Polier & Kolonne",
    points: [
      "Kein Rumtelefonieren – einer bestellt für die ganze Kolonne.",
      "Warmes Essen, ohne in der Pause irgendwo hinzufahren.",
      "„Wie letzte Woche“ – einmal tippen, fertig.",
      "Immer was mit Fleisch und was Vegetarisches dabei.",
    ],
  },
];

const MODELS = [
  {
    title: "Imbisswagen auf die Baustelle",
    forWhom: "Für Bauherren & große Baustellen. Direktzahlung vor Ort.",
    points: [
      "Wir stellen den Wagen für die vereinbarte Zeit direkt aufs Gelände.",
      "Jeder zahlt vor Ort selbst – bar oder Karte, keine Sammelrechnung nötig.",
      "Ideal, wenn viele Firmen gleichzeitig auf der Baustelle sind.",
      "Sie stellen nur den Standplatz – den Rest machen wir.",
    ],
  },
  {
    title: "Sammelbestellung & Abo",
    forWhom: "Für einzelne Firmen & Kolonnen.",
    points: [
      "Ein Polier bestellt für die Kolonne – wir liefern warm und pünktlich.",
      "Abrechnung als Sammelrechnung: monatlich, als Paket (10/20/30 Essen) oder Abo.",
      "Feste Konditionen, planbare Kosten für die Firma.",
    ],
  },
  {
    title: "Lieferung ins Büro",
    forWhom: "Für Bauleitung & Büro-Teams.",
    points: [
      "Mittagessen direkt in den Bauleitungscontainer oder ins Büro.",
      "Vorbestellung, feste Lieferzeit – auch für kleine Teams.",
      "Wechselnde Gerichte, immer mit vegetarischer Option.",
    ],
  },
];

const H2 = "font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900";

export default function BaustellenCateringPage() {
  return (
    <div className="bg-warm-50 text-neutral-900">
      {/* ===== Kopf: gleiche Leiste wie die Hauptseite, mit Telefon und Anfrage ===== */}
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
            <a href="#anfrage" className="c-btn">
              <span className="sm:hidden">Anfragen</span>
              <span className="hidden sm:inline">Bedarf anfragen</span>
            </a>
          </div>
        </div>
      </header>

      <main id="inhalt">
        {/* ===== Kopfbild, darunter die Worte ===== */}
        <section>
          <div className="relative h-[42vh] min-h-[260px] max-h-[520px] md:h-[54vh] overflow-hidden bg-warm-100">
            <Image
              src="/images/catering/hero.png"
              alt="Bauarbeiter genießen frische Bulette und Bratwurst am Food-Anhänger auf der Baustelle"
              fill
              priority
              sizes="100vw"
              className="object-cover c-enter-photo"
            />
          </div>
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6 pt-8 pb-12 md:pt-10 md:pb-16">
            <h1
              className="c-enter lg:col-span-7 font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900"
              style={{ animationDelay: "0.1s" }}
            >
              Warmes Mittagessen direkt auf die Baustelle
            </h1>
            <div className="c-enter lg:col-span-5 lg:pt-2" style={{ animationDelay: "0.2s" }}>
              <p className="text-lg md:text-xl leading-relaxed text-neutral-700">
                Wir kochen morgens in unserer Berliner Großküche und bringen das Mittagessen warm zu Ihnen aufs
                Gelände. Einmal am Vortag bestellen – um den Rest kümmern wir uns. Auch da, wo weit und breit
                kein Imbiss ist.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <a href="#anfrage" className="c-btn">
                  Bedarf anfragen
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
                <a href="#ablauf" className="c-btn c-btn--ghost">
                  Ablauf ansehen
                </a>
              </div>
            </div>
          </div>
          <ul className="c-wrap grid grid-cols-2 lg:grid-cols-4 gap-x-6 border-t border-neutral-300 pb-4">
            {FACTS.map((fact) => (
              <li key={fact} className="py-4 text-base text-neutral-900 border-b border-neutral-300 lg:border-b-0">
                {fact}
              </li>
            ))}
          </ul>
        </section>

        {/* ===== Problem und Lösung ===== */}
        <section className="py-20 md:py-28">
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
            <div className="lg:col-span-6">
              <h2 className={H2}>Mittagspause auf der Baustelle? Meistens kalt und kompliziert.</h2>
              <dl className="mt-8 border-t border-neutral-300">
                {PROBLEMS.map(({ bad, good }) => (
                  <div key={bad} className="py-5 border-b border-neutral-300">
                    <dt className="text-base text-neutral-600">{bad}</dt>
                    <dd className="text-lg font-medium text-neutral-900 mt-1">{good}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-5 lg:col-start-8 c-photo aspect-[4/5]">
              <Image
                src="/images/catering/bauarbeiter.png"
                alt="Zufriedener Bauarbeiter mit warmem Mittagessen auf der Baustelle"
                fill
                sizes="(max-width: 1024px) 100vw, 486px"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* ===== Ablauf: das eine Markenband ===== */}
        <section id="ablauf" className="bg-brand text-warm-50 py-20 md:py-28 scroll-mt-20">
          <div className="c-wrap">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-4 mb-12 md:mb-16">
              <h2 className="lg:col-span-6 font-heading text-[28px] md:text-[40px] leading-tight text-warm-50">
                In vier Schritten satt
              </h2>
              <p className="lg:col-span-5 lg:col-start-8 text-lg leading-relaxed text-warm-100">
                Sie bestellen einmal. Ums Kochen, Fahren und Pünktlichsein kümmern wir uns.
              </p>
            </div>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
              {STEPS.map(({ title, text }, i) => (
                <li key={title} className="border-t border-warm-50/30 pt-5">
                  <p className="font-heading text-[40px] leading-none text-ember" aria-hidden>
                    {i + 1}
                  </p>
                  <h3 className="font-heading text-[22px] leading-snug text-warm-50 mt-4">{title}</h3>
                  <p className="text-base leading-relaxed text-warm-100 mt-2">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ===== Was auf den Teller kommt ===== */}
        <section className="py-20 md:py-28">
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
            <div className="lg:col-span-6">
              <h2 className={H2}>Deftig, ehrlich, richtig satt machend</h2>
              <p className="mt-6 text-lg leading-relaxed text-neutral-700 max-w-xl">
                Bulette, Bratwurst, Gulasch, Schnitzel – dazu Eintöpfe und immer eine vegetarische Option.
                Klassische Hausmannskost, frisch gekocht, in Mengen, die einen Arbeitstag durchtragen.
              </p>
              <ul className="mt-8 border-t border-neutral-300">
                {FOOD_POINTS.map((point) => (
                  <li key={point} className="py-4 text-lg text-neutral-900 border-b border-neutral-300">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-6 c-photo aspect-[4/3] self-start">
              <Image
                src="/images/catering/essen.png"
                alt="Frische Bulette, Bratwurst und Pommes – dampfend serviert"
                fill
                sizes="(max-width: 1024px) 100vw, 588px"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* ===== Beispiel-Wochenmenü ===== */}
        <section className="bg-warm-100 py-20 md:py-28">
          <div className="c-wrap">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
              <h2 className={H2}>So sieht eine Woche aus</h2>
              <p className="text-base text-neutral-700 max-w-sm">
                Beispiel mit 2–3 Gerichten zur Auswahl pro Tag. Ihr echtes Menü stimmen wir ab.
              </p>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-x-3 md:gap-x-6 gap-y-10">
              {WEEK.map(({ day, dish, veg, img }) => (
                <div key={day}>
                  <div className="c-photo aspect-[4/3]">
                    <Image src={img} alt={dish} fill sizes="(max-width: 1024px) 50vw, 220px" className="object-cover" />
                  </div>
                  <p className="text-base text-neutral-600 mt-4">{day}</p>
                  <h3 className="font-sans text-lg font-medium leading-snug tracking-normal text-neutral-900 mt-1">
                    {dish}
                  </h3>
                  <p className="text-base text-neutral-700 mt-1">Vegetarisch: {veg}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Handwerker-Menü mit Preisen ===== */}
        <section className="py-20 md:py-28">
          <div className="c-wrap">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
              <h2 className={H2}>Handwerker-Menü: deftig, schnell, preiswert</h2>
              <Link
                href="/baustellen-catering/speisekarte"
                className="inline-flex items-center gap-2 text-base text-neutral-900 py-2 shrink-0"
              >
                <span className="c-link">Ganze Speisekarte</span>
                <ArrowRight className="c-arrow h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-3 md:gap-x-6 gap-y-10">
              {SNACKS.map(({ name, price, img }) => (
                <div key={name}>
                  <div className="c-photo aspect-[4/3]">
                    <Image src={img} alt={name} fill sizes="(max-width: 1024px) 50vw, 220px" className="object-cover" />
                  </div>
                  <h3 className="font-sans text-base md:text-lg font-medium leading-snug tracking-normal text-neutral-900 mt-4">
                    {name}
                  </h3>
                  <p className="text-base tabular-nums text-neutral-700 mt-1">{price}</p>
                </div>
              ))}
            </div>

            <div className="mt-14 border-t border-b border-neutral-300 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="font-heading text-[22px] md:text-2xl leading-snug text-neutral-900">
                  Lieber ein warmes Mittagessen?
                </h3>
                <p className="text-base leading-relaxed text-neutral-700 mt-1 max-w-xl">
                  Vollwertige, täglich wechselnde Gerichte wie in unserer Kantine – z.&nbsp;B. Gulasch, Schnitzel
                  oder Königsberger Klopse, warm geliefert.
                </p>
              </div>
              <p className="shrink-0 text-base text-neutral-700">
                <span className="font-heading text-[32px] leading-none text-primary tabular-nums">6,00 €</span> pro
                Portion
              </p>
            </div>
            <p className="mt-4 text-sm text-neutral-600">
              Richtpreise inkl. MwSt. – finale Preise, Mengen &amp; Mengenrabatte stimmen wir individuell mit Ihnen
              ab.
            </p>
          </div>
        </section>

        {/* ===== Menüs & Sets ===== */}
        <section className="bg-warm-100 py-20 md:py-28">
          <div className="c-wrap">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
              <h2 className={H2}>Menüs und Sets: im Set sparen</h2>
              <p className="text-base text-neutral-700 max-w-sm">
                Beliebte Kombinationen – immer günstiger als einzeln. Ideal für die Sammelbestellung.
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
            <p className="mt-10 text-sm text-neutral-600">
              Richtpreise inkl. MwSt. – Sets individuell kombinierbar, Mengenrabatte auf Anfrage.
            </p>
          </div>
        </section>

        {/* ===== Für wen ===== */}
        <section className="py-20 md:py-28">
          <div className="c-wrap">
            <h2 className={`${H2} mb-10 md:mb-14`}>Gemacht für den Bau</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-12">
              {AUDIENCES.map(({ title, points }) => (
                <div key={title}>
                  <h3 className="font-heading text-[22px] md:text-2xl leading-snug text-neutral-900 mb-4">{title}</h3>
                  <ul className="border-t border-neutral-300">
                    {points.map((point) => (
                      <li key={point} className="py-4 text-lg text-neutral-900 border-b border-neutral-300">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Drei Wege ===== */}
        <section className="pb-20 md:pb-28">
          <div className="c-wrap">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-4 mb-10 md:mb-14">
              <h2 className={`${H2} lg:col-span-6`}>Drei Wege, wie das Essen zu Ihnen kommt</h2>
              <p className="lg:col-span-5 lg:col-start-8 text-lg leading-relaxed text-neutral-700">
                Ob ganze Baustelle, einzelne Kolonne oder Büro-Team: Wir richten uns danach, wie bei Ihnen
                gearbeitet wird.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-6 gap-y-12">
              {MODELS.map(({ title, forWhom, points }) => (
                <div key={title} className="border-t border-neutral-900 pt-5">
                  <h3 className="font-heading text-[22px] md:text-2xl leading-snug text-neutral-900">{title}</h3>
                  <p className="text-base text-neutral-600 mt-2">{forWhom}</p>
                  <ul className="mt-4">
                    {points.map((point) => (
                      <li key={point} className="py-3 text-base leading-relaxed text-neutral-900 border-t border-neutral-300">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-10 text-base text-neutral-700">
              Nicht sicher, was zu Ihrer Baustelle passt?{" "}
              <a href="#anfrage" className="text-primary">
                <span className="c-link">Fragen Sie uns, wir schlagen etwas vor.</span>
              </a>
            </p>
          </div>
        </section>

        {/* ===== Liefergebiet ===== */}
        <section className="bg-warm-100 py-20 md:py-28">
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
            <div className="lg:col-span-6">
              <h2 className={H2}>Liefergebiet: Berlin und Brandenburg</h2>
              <p className="mt-6 text-lg leading-relaxed text-neutral-700 max-w-xl">
                Wir beliefern Baustellen im gesamten Berliner Stadtgebiet und im angrenzenden Brandenburg. Ihre
                Baustelle liegt am Rand? Fragen Sie einfach an – meistens lässt sich etwas einrichten.
              </p>
              <p className="mt-6 text-base text-neutral-900">Großküche: Am alten Flugplatz 100, 10318 Berlin</p>
            </div>
            <div className="lg:col-span-6 c-photo aspect-[4/3]">
              <Image
                src="/images/catering/truck.png"
                alt="Der Culinarium Food-Truck auf einer Berliner Baustelle"
                fill
                sizes="(max-width: 1024px) 100vw, 588px"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* ===== Anfrage ===== */}
        <section id="anfrage" className="py-20 md:py-28 scroll-mt-20">
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
            <div className="lg:col-span-6">
              <h2 className={H2}>Bedarf anfragen, wir melden uns</h2>
              <p className="mt-6 text-lg leading-relaxed text-neutral-700 max-w-xl">
                Sagen Sie uns kurz, um welche Baustelle es geht und für wie viele Leute. Wir besprechen Mengen,
                Lieferzeit und Konditionen – kostenlos und unverbindlich.
              </p>
              <div className="mt-8 border-t border-neutral-300">
                <a
                  href={`tel:${PHONE_TEL}`}
                  className="flex items-baseline justify-between gap-6 py-4 border-b border-neutral-300"
                >
                  <span className="text-base text-neutral-600">Direkt anrufen</span>
                  <span className="text-lg font-medium text-neutral-900">
                    <span className="c-link">{PHONE_DISPLAY}</span>
                  </span>
                </a>
                <a
                  href={`https://wa.me/${WHATSAPP}?text=${WHATSAPP_TEXT}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-baseline justify-between gap-6 py-4 border-b border-neutral-300"
                >
                  <span className="text-base text-neutral-600">Per WhatsApp schreiben</span>
                  <span className="text-lg font-medium text-neutral-900">
                    <span className="c-link">Chat öffnen</span>
                  </span>
                </a>
              </div>
              <div className="c-photo aspect-[4/3] mt-10">
                <Image
                  src="/images/catering/uebergabe.png"
                  alt="Übergabe des warmen Mittagessens an Bauarbeiter auf der Baustelle"
                  fill
                  sizes="(max-width: 1024px) 100vw, 588px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-6 bg-brand p-6 sm:p-10 self-start">
              <CateringInquiryForm />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

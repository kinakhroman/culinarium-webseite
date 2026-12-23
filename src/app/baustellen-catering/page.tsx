import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { CateringShell } from "@/components/catering/shell";
import {
  ArrowLink,
  CateringHero,
  FaqSection,
  H2,
  H3,
  InquirySection,
  JsonLd,
  LineList,
} from "@/components/catering/blocks";
import { PriceCalculator } from "@/components/catering/price-calculator";
import { InView } from "@/components/in-view";
import {
  BERLIN_DISTRICTS,
  CATERING_PATHS,
  SETS,
  SNACKS,
  WARM_MEAL_PRICE,
  breadcrumbJsonLd,
  faqJsonLd,
  serviceJsonLd,
  whatsappLink,
  type Faq,
} from "@/lib/catering";
import { cateringMetadata } from "@/lib/catering-metadata";
import { getWeekPlanRows, type WeekPlanRow } from "@/lib/menu-db";
import { DAYS_DE, formatCurrency, getWeekStart } from "@/lib/utils";

// Zeigt den aktuellen Wochenplan, deshalb erst beim Aufruf erzeugen.
export const dynamic = "force-dynamic";

const PATH = CATERING_PATHS.baustelle;
const DESCRIPTION =
  "Baustellen-Catering in Berlin und Brandenburg: warmes Mittagessen für 6 € pro Portion, bis 16 Uhr am Vortag bestellt, bis ans Tor geliefert. Eine Sammelrechnung.";

export const metadata = cateringMetadata({
  title: "Baustellen-Catering Berlin: Mittagessen auf die Baustelle",
  description: DESCRIPTION,
  image: "/images/catering/hero.png",
  imageAlt: "Zwei Bauarbeiter essen vor einem Imbisswagen auf der Baustelle",
});

const WHATSAPP_TEXT = "Hallo Culinarium, wir interessieren uns für die Belieferung unserer Baustelle.";

const FACTS = [
  "Lieferung bis ans Baustellentor",
  "Bestellung bis 16 Uhr am Vortag",
  "Eine Sammelrechnung für alle",
  "Auf Wunsch vegetarisch oder ohne Schwein",
];

const PROBLEMS = [
  {
    bad: "In der Nähe gibt es keinen Imbiss, keinen Bäcker und keinen Supermarkt.",
    good: "Das warme Essen kommt bis ans Baustellentor.",
  },
  {
    bad: "Die halbe Pause geht für den Weg zum Essen drauf.",
    good: "Die Lieferzeit steht vorher fest, die Pause bleibt eine Pause.",
  },
  {
    bad: "Jeder besorgt sich selbst etwas, und am Ende gibt es kalte Stullen.",
    good: "Einer bestellt für die ganze Kolonne.",
  },
];

const WAYS = [
  {
    title: "Sammelbestellung oder Abo",
    text: "Für einzelne Firmen und Kolonnen. Ein Polier bestellt, wir liefern zur festen Zeit. Abgerechnet wird monatlich, als Paket mit 10, 20 oder 30 Essen oder im Abo.",
    href: "#preise",
    cta: "Preis überschlagen",
    img: "/images/catering/uebergabe.png",
    alt: "Übergabe von verpacktem Mittagessen an zwei Bauarbeiter",
  },
  {
    title: "Imbisswagen auf dem Gelände",
    text: "Für Bauherren und große Baustellen mit vielen Firmen. Der Wagen steht für die vereinbarte Zeit bei Ihnen, jeder zahlt selbst, bar oder mit Karte.",
    href: CATERING_PATHS.wagen,
    cta: "Imbisswagen ansehen",
    img: "/images/catering/truck.png",
    alt: "Imbisswagen mit offener Verkaufsklappe zwischen Baukränen",
  },
  {
    title: "Mittagessen für Bauleitung und Büro",
    text: "Für Teams im Bauleitungscontainer oder im Büro. Vorbestellen, feste Lieferzeit, auch für kleine Gruppen.",
    href: CATERING_PATHS.firmen,
    cta: "Angebot für Firmen ansehen",
    img: "/images/catering/klopse.png",
    alt: "Königsberger Klopse mit Kartoffeln und Kapernsauce",
  },
];

const STEPS = [
  {
    title: "Vorbestellen",
    text: "Bis 16 Uhr für den nächsten Tag, per Anruf, WhatsApp oder über das Formular.",
  },
  {
    title: "Morgens kochen",
    text: "Wir kochen am Liefertag in unserer Küche in Karlshorst, in der Menge, die Sie bestellt haben.",
  },
  {
    title: "Liefern",
    text: "Das Essen kommt warm und zur vereinbarten Zeit bis ans Tor.",
  },
  {
    title: "Abrechnen",
    text: "Pro Essen, als Sammelrechnung an die Firma oder als Mittagessen-Abo.",
  },
];

const WEEK = [
  { day: "Montag", dish: "Gulasch mit Kartoffeln", veg: "Gemüse-Curry mit Reis", img: "/images/catering/gulasch.png" },
  { day: "Dienstag", dish: "Schnitzel mit Pommes", veg: "Käsespätzle", img: "/images/catering/schnitzel.png" },
  { day: "Mittwoch", dish: "Bulette mit Püree", veg: "Linseneintopf", img: "/images/menu/frikadellen-in-rahmsosse-mit-kartoffelpueree.png" },
  { day: "Donnerstag", dish: "Königsberger Klopse", veg: "Gefüllte Paprika", img: "/images/catering/klopse.png" },
  { day: "Freitag", dish: "Currywurst mit Pommes", veg: "Falafel-Bowl", img: "/images/catering/currywurst.png" },
];

const CHECKLIST = [
  "Adresse der Baustelle und das richtige Tor",
  "Ein Ansprechpartner mit Handynummer",
  "Zahl der Essen und die Uhrzeit der Pause",
  "Wer vegetarisch isst, kein Schwein isst oder Allergien hat",
  "Rechnungsadresse und, falls nötig, Ihre Bestellnummer",
];

const FAQS: Faq[] = [
  {
    q: "Was kostet ein Mittagessen auf der Baustelle?",
    a: "Ein warmes Mittagessen kostet als Richtpreis 6,00 € pro Portion inkl. MwSt. Kleine Sachen wie eine Bulette mit Schrippe gibt es ab 2,50 €, Sets mit Getränk ab 3,00 €. Den genauen Preis stimmen wir nach Menge und Lieferort mit Ihnen ab.",
  },
  {
    q: "Bis wann muss ich bestellen?",
    a: "Bis 16 Uhr am Vortag. Das geht telefonisch, per WhatsApp oder über das Anfrageformular.",
  },
  {
    q: "Wie viele Essen muss ich mindestens abnehmen?",
    a: "Das hängt davon ab, wo Ihre Baustelle liegt und wie oft wir kommen. Nennen Sie uns Ort und Personenzahl, dann sagen wir Ihnen, ob und zu welchem Preis es passt.",
  },
  {
    q: "Wohin liefern Sie?",
    a: "Wir beliefern Baustellen im ganzen Berliner Stadtgebiet und im angrenzenden Brandenburg. Unsere Küche ist in Berlin-Karlshorst. Liegt Ihre Baustelle weiter draußen, fragen Sie trotzdem an, meistens lässt sich etwas einrichten.",
  },
  {
    q: "Wie wird abgerechnet?",
    a: "Die Firma bekommt eine Sammelrechnung, auf Wunsch am Monatsende. Möglich sind auch Pakete mit 10, 20 oder 30 Essen und ein Abo. Beim Imbisswagen zahlt jeder selbst vor Ort, bar oder mit Karte.",
  },
  {
    q: "Können Sie mehrere Baustellen beliefern?",
    a: "Ja. Schreiben Sie uns die Adressen und die Personenzahl je Baustelle, dann planen wir die Lieferungen zusammen und Sie bekommen eine Rechnung.",
  },
  {
    q: "Gibt es vegetarisches Essen, Essen ohne Schwein oder halal?",
    a: "Ja, auf Wunsch. Sagen Sie uns bei der Bestellung, wie viele Portionen Sie davon brauchen.",
  },
  {
    q: "Wo erfahre ich die Allergene?",
    a: "Fragen Sie uns vor der Bestellung telefonisch oder per WhatsApp, wir nennen Ihnen die Allergene zu jedem Gericht. Bei den Gerichten unseres Wochenplans stehen sie auch online dabei.",
  },
];

/** Gerichte der laufenden Woche, sonst der kommenden. Ohne Datenbank bleibt der Abschnitt weg. */
async function getCurrentWeek(): Promise<{ rows: WeekPlanRow[]; isCurrent: boolean } | null> {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
  const current = getWeekStart(now);
  const next = new Date(current);
  next.setDate(next.getDate() + 7);
  const weekend = now.getDay() === 0 || now.getDay() === 6;
  try {
    for (const start of weekend ? [next, current] : [current, next]) {
      const rows = await getWeekPlanRows(start);
      if (rows.length > 0) return { rows, isCurrent: start === current };
    }
  } catch {
    /* Datenbank nicht erreichbar */
  }
  return null;
}

export default async function BaustellenCateringPage() {
  const week = await getCurrentWeek();

  return (
    <CateringShell>
      <JsonLd
        data={[
          serviceJsonLd({
            name: "Baustellen-Catering",
            serviceType: "Baustellen-Catering",
            description: DESCRIPTION,
            path: PATH,
            image: "/images/catering/hero.png",
            offers: [
              { name: "Warmes Mittagessen", price: WARM_MEAL_PRICE },
              ...SETS.map((s) => ({ name: s.name, description: s.items, price: s.price })),
            ],
          }),
          breadcrumbJsonLd([
            { name: "Startseite", path: "" },
            { name: "Baustellen-Catering", path: PATH },
          ]),
          faqJsonLd(FAQS),
        ]}
      />

      <CateringHero
        image="/images/catering/hero.png"
        alt="Zwei Bauarbeiter essen vor einem Imbisswagen auf der Baustelle"
        title="Baustellen-Catering in Berlin: warmes Mittagessen bis ans Tor"
        facts={FACTS}
      >
        <p className="text-lg md:text-xl leading-relaxed text-neutral-700">
          Wir kochen morgens in Karlshorst und bringen das Essen warm auf Ihre Baustelle in Berlin und
          Brandenburg. Ein Mittagessen kostet rund {formatCurrency(WARM_MEAL_PRICE)}, einer bestellt am Vortag für
          alle.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <a href="#anfrage" className="c-btn">
            Angebot anfragen
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
          <a
            href={whatsappLink(WHATSAPP_TEXT)}
            target="_blank"
            rel="noopener noreferrer"
            className="c-btn c-btn--ghost"
          >
            Per WhatsApp schreiben
          </a>
        </div>
      </CateringHero>

      {/* ===== Problem und Lösung ===== */}
      <section className="py-20 md:py-28">
        <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
          <div className="lg:col-span-6">
            <h2 className={H2}>Mittagspause auf der Baustelle, ohne Fahrerei</h2>
            <dl className="mt-8 border-t border-neutral-300">
              {PROBLEMS.map(({ bad, good }) => (
                <div key={bad} className="py-5 border-b border-neutral-300">
                  <dt className="text-base text-neutral-600">{bad}</dt>
                  <dd className="text-lg font-medium text-neutral-900 mt-1">{good}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6">
              <ArrowLink href={CATERING_PATHS.ratgeber}>Ratgeber: Verpflegung auf der Baustelle planen</ArrowLink>
            </div>
          </div>
          <div className="lg:col-span-5 lg:col-start-8 c-photo aspect-[4/3] lg:aspect-[4/5]">
            <Image
              src="/images/catering/bauarbeiter.png"
              alt="Bauarbeiter mit Helm und Warnweste isst eine Bulette"
              fill
              sizes="(max-width: 1024px) 100vw, 486px"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* ===== Drei Wege ===== */}
      <section className="pb-20 md:pb-28">
        <div className="c-wrap">
          <h2 className={`${H2} mb-10 md:mb-14 max-w-3xl`}>Liefern lassen oder den Wagen kommen lassen</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-12">
            {WAYS.map((way) => (
              <Link key={way.title} href={way.href} className="c-card">
                <div className="c-photo aspect-[4/3]">
                  <Image src={way.img} alt={way.alt} fill sizes="(max-width: 768px) 100vw, 384px" className="object-cover" />
                </div>
                <h3 className={`${H3} mt-5`}>{way.title}</h3>
                <p className="text-base leading-relaxed text-neutral-700 mt-2">{way.text}</p>
                <p className="inline-flex items-center gap-2 text-base text-neutral-900 mt-4">
                  <span className="c-link">{way.cta}</span>
                  <ArrowRight className="c-arrow h-4 w-4" aria-hidden />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Preisrechner ===== */}
      <section id="preise" className="bg-warm-100 py-20 md:py-28 scroll-mt-16">
        <div className="c-wrap">
          <h2 className={`${H2} mb-10 md:mb-14`}>Was kostet das Essen für Ihre Kolonne?</h2>
          <PriceCalculator />
        </div>
      </section>

      {/* ===== Woche: Beispiel und aktueller Plan ===== */}
      <section className="py-20 md:py-28">
        <div className="c-wrap">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-4 mb-10 md:mb-14">
            <h2 className={`${H2} lg:col-span-6`}>Hausmannskost, jeden Tag etwas anderes</h2>
            <p className="lg:col-span-5 lg:col-start-8 text-lg leading-relaxed text-neutral-700">
              So kann eine Woche aussehen. Welche Gerichte es bei Ihnen gibt, sprechen wir vorher ab.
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

          {week && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6 mt-16 md:mt-20">
              <div className="lg:col-span-5">
                <h3 className={H3}>
                  {week.isCurrent ? "Das kocht unsere Kantine diese Woche" : "Das kocht unsere Kantine nächste Woche"}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-neutral-700 max-w-md">
                  Der Wochenplan wechselt jeden Montag. Er zeigt, was bei uns auf den Tisch kommt.
                </p>
                <div className="mt-3">
                  <ArrowLink href="/wochenplan">Wochenplan mit Allergenen</ArrowLink>
                </div>
              </div>
              <InView as="ul" className="c-rows lg:col-span-7 border-t border-neutral-300">
                {week.rows.map((row, i) => (
                  <li
                    key={`${row.dayOfWeek}-${row.menuItemId}`}
                    style={{ "--i": i } as React.CSSProperties}
                    className="grid grid-cols-[6.5rem_1fr] gap-x-4 py-4 border-b border-neutral-300"
                  >
                    <span className="text-base text-neutral-600">{DAYS_DE[row.dayOfWeek]}</span>
                    <span className="text-base md:text-lg leading-snug text-neutral-900">{row.name}</span>
                  </li>
                ))}
              </InView>
            </div>
          )}
        </div>
      </section>

      {/* ===== Ablauf: das eine Markenband ===== */}
      <section id="ablauf" className="bg-brand text-warm-50 py-20 md:py-28 scroll-mt-16">
        <div className="c-wrap">
          <h2 className="font-heading text-[28px] md:text-[40px] leading-tight text-warm-50 mb-12 md:mb-16">
            So läuft die Lieferung ab
          </h2>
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

      {/* ===== Sets und Preisliste ===== */}
      <section className="py-20 md:py-28">
        <div className="c-wrap">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
            <h2 className={H2}>Frühstück, Imbiss und Sets</h2>
            <ArrowLink href={CATERING_PATHS.karte}>Ganze Speisekarte mit Fotos</ArrowLink>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-3 md:gap-x-6 gap-y-10 md:gap-y-12">
            {SETS.map(({ name, items, price, old, img }) => (
              <div key={name}>
                <div className="c-photo aspect-[4/3]">
                  <Image src={img} alt={items} fill sizes="(max-width: 1024px) 50vw, 384px" className="object-cover" />
                </div>
                <h3 className="font-heading text-xl md:text-2xl leading-snug text-neutral-900 mt-4">{name}</h3>
                <p className="text-base text-neutral-700 mt-1">{items}</p>
                <p className="mt-2 flex flex-wrap items-baseline gap-x-3 tabular-nums">
                  <span className="text-xl font-medium text-primary">{formatCurrency(price)}</span>
                  <span className="text-base text-neutral-600">einzeln {formatCurrency(old)}</span>
                </p>
              </div>
            ))}
          </div>

          <h3 className={`${H3} mt-16 md:mt-20 mb-6`}>Einzelpreise</h3>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-12 border-t border-neutral-300 tabular-nums">
            {SNACKS.map(({ name, price }) => (
              <div key={name} className="flex items-baseline justify-between gap-6 py-4 border-b border-neutral-300">
                <dt className="text-lg text-neutral-900">{name}</dt>
                <dd className="text-lg text-neutral-900 shrink-0">{formatCurrency(price)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-base text-neutral-600">
            Richtpreise inkl. MwSt. Mengenrabatte stimmen wir einzeln mit Ihnen ab.
          </p>
        </div>
      </section>

      {/* ===== Liefergebiet ===== */}
      <section id="liefergebiet" className="bg-warm-100 py-20 md:py-28 scroll-mt-16">
        <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
          <div className="lg:col-span-5">
            <h2 className={H2}>Liefergebiet: Berlin und das Umland</h2>
            <p className="mt-6 text-lg leading-relaxed text-neutral-700">
              Unsere Küche ist am Alten Flugplatz in Karlshorst, im Osten der Stadt. Von dort fahren wir zu
              Baustellen in ganz Berlin und im angrenzenden Brandenburg.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-neutral-700">
              Ihre Baustelle liegt weiter draußen? Fragen Sie an, meistens lässt sich etwas einrichten.
            </p>
          </div>
          <ul className="lg:col-span-6 lg:col-start-7 grid grid-cols-1 sm:grid-cols-2 gap-x-6 self-start border-t border-neutral-300">
            {BERLIN_DISTRICTS.map((d) => (
              <li key={d} className="py-3 text-lg text-neutral-900 border-b border-neutral-300">
                {d}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ===== Was wir brauchen ===== */}
      <section className="pt-20 md:pt-28">
        <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
          <div className="lg:col-span-4">
            <h2 className={H2}>Was wir von Ihnen brauchen</h2>
            <p className="mt-6 text-lg leading-relaxed text-neutral-700">
              Mit diesen Angaben können wir gleich ein Angebot machen. Fehlt etwas, fragen wir nach.
            </p>
          </div>
          <LineList items={CHECKLIST} className="lg:col-span-7 lg:col-start-6" />
        </div>
      </section>

      <FaqSection title="Häufige Fragen zum Baustellen-Catering" faqs={FAQS} />

      <InquirySection
        title="Angebot für Ihre Baustelle anfragen"
        text="Schreiben Sie uns, wo die Baustelle liegt und für wie viele Leute Sie Essen brauchen. Wir melden uns mit Preis und Lieferzeit. Die Anfrage kostet nichts und bindet Sie nicht."
        whatsappText={WHATSAPP_TEXT}
        kind="lieferung"
      />
    </CateringShell>
  );
}

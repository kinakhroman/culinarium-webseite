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
  "Baustellen-Catering in Berlin und Brandenburg: Unser Imbisswagen steht auf Ihrer Baustelle, jeder kauft und zahlt selbst. Frühstück, Imbiss, Mittag ab 1,50 €.";

export const metadata = cateringMetadata({
  title: "Baustellen-Catering Berlin: Imbisswagen für die Baustelle",
  description: DESCRIPTION,
  image: "/images/catering/wagen-culinarium.jpg",
  imageAlt: "Weißer Culinarium-Verkaufswagen auf einer Baustelle, ein Koch reicht einem Bauarbeiter das Essen",
});

const WHATSAPP_TEXT = "Hallo Culinarium, wir interessieren uns für einen Imbisswagen auf unserer Baustelle.";

const FACTS = [
  "Der Wagen steht bereit",
  "Jeder zahlt selbst, bar oder mit Karte",
  "Keine Vorbestellung",
  "Wir bringen ihn, Sie stellen den Platz",
];

const PROBLEMS = [
  {
    bad: "In der Nähe gibt es keinen Imbiss, keinen Bäcker und keinen Supermarkt.",
    good: "Der Imbiss steht auf der Baustelle.",
  },
  {
    bad: "Die halbe Pause geht für den Weg zum Essen drauf.",
    good: "Zum Wagen sind es ein paar Schritte.",
  },
  {
    bad: "Einer muss für alle sammeln, bestellen und das Geld auslegen.",
    good: "Jeder sucht sich selbst etwas aus und zahlt selbst.",
  },
];

const STEPS = [
  {
    title: "Anfragen",
    text: "Sie schreiben uns, wo gebaut wird, wie viele Leute dort arbeiten und wie lange die Baustelle läuft.",
  },
  {
    title: "Platz festlegen",
    text: "Wir klären mit Ihnen Standort, Zufahrt, Strom und Wasser, dazu Tage und Pausenzeiten.",
  },
  {
    title: "Wagen bringen",
    text: "Wir bringen den Wagen zum vereinbarten Termin und stellen ihn auf dem Gelände auf.",
  },
  {
    title: "Verkaufen",
    text: "Zu den Pausen ist die Klappe offen. Jeder bestellt am Wagen und zahlt direkt.",
  },
];

const WARM = [
  { dish: "Gulasch mit Kartoffeln", img: "/images/catering/gulasch.png" },
  { dish: "Schnitzel mit Pommes", img: "/images/catering/schnitzel.png" },
  { dish: "Königsberger Klopse", img: "/images/catering/klopse.png" },
  { dish: "Gemüse-Curry mit Reis", img: "/images/menu/gemuese-curry.png" },
];

const CLARIFY = [
  "Wie viele Leute arbeiten auf der Baustelle, und wie lange läuft sie noch?",
  "Wo kann der Wagen stehen, und wie kommt er dorthin?",
  "Gibt es am Standplatz Strom und Wasser?",
  "An welchen Tagen und zu welchen Pausenzeiten soll der Wagen offen sein?",
  "Wer erlaubt das Aufstellen: Bauherr, Generalunternehmer oder Grundstückseigentümer?",
];

const FAQS: Faq[] = [
  {
    q: "Liefern Sie auch Essen auf die Baustelle?",
    a: "Nein. Wir stellen einen Wagen auf das Gelände und verkaufen dort. Niemand muss Bestellungen sammeln oder am Vortag Bescheid geben.",
  },
  {
    q: "Ab wann kann der Wagen kommen?",
    a: "Der Wagen ist da und kann gebracht werden. Den Termin legen wir mit Ihnen fest, sobald Standplatz, Zufahrt und Strom geklärt sind.",
  },
  {
    q: "Was kostet der Imbisswagen den Bauherrn?",
    a: "Das Essen zahlt jeder selbst am Wagen. Zu welchen Bedingungen wir den Wagen aufstellen, hängt von Standort, Dauer und Zahl der Leute ab. Das klären wir mit Ihnen im Angebot.",
  },
  {
    q: "Was kostet das Essen am Wagen?",
    a: "Ein belegtes Brötchen kostet 1,50 €, eine Bulette mit Schrippe 2,50 €, Currywurst mit Pommes 4,00 € und ein warmes Mittagsgericht 6,00 €. Das sind Richtpreise inkl. MwSt.",
  },
  {
    q: "Ab wie vielen Leuten lohnt sich der Wagen?",
    a: "Er passt am besten, wenn mehrere Firmen gleichzeitig auf der Baustelle arbeiten. Nennen Sie uns die ungefähre Zahl und die Dauer, dann sagen wir Ihnen, ob es sich trägt.",
  },
  {
    q: "Wie kann man am Wagen zahlen?",
    a: "Bar oder mit Karte.",
  },
  {
    q: "Braucht der Imbisswagen eine Genehmigung?",
    a: "Auf dem Baustellengelände muss vor allem der Eigentümer oder Bauherr einverstanden sein. Soll der Wagen auf öffentlichem Straßenland stehen, kann eine Sondernutzungserlaubnis nötig sein. Am besten planen Sie den Platz deshalb innerhalb des Bauzauns.",
  },
  {
    q: "Wo in Berlin stellen Sie den Wagen auf?",
    a: "Auf Baustellen im ganzen Berliner Stadtgebiet und im angrenzenden Brandenburg. Unsere Küche ist in Berlin-Karlshorst. Liegt Ihre Baustelle weiter draußen, fragen Sie trotzdem an.",
  },
  {
    q: "Wo erfahre ich die Allergene?",
    a: "Fragen Sie am Wagen oder vorher telefonisch, wir nennen Ihnen die Allergene zu jedem Gericht.",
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
            name: "Baustellen-Catering mit Imbisswagen",
            serviceType: "Baustellen-Catering, Imbisswagen, mobile Baustellenverpflegung",
            description: DESCRIPTION,
            path: PATH,
            image: "/images/catering/wagen-culinarium.jpg",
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
        image="/images/catering/wagen-culinarium.jpg"
        alt="Weißer Culinarium-Verkaufswagen auf einer Baustelle, ein Koch reicht einem Bauarbeiter das Essen"
        photoClass="md:h-[62vh] max-h-[640px]"
        photoPosition="object-[50%_30%]"
        photoNote="Gestaltungsbeispiel: So sieht der Wagen mit unserer Beschriftung aus."
        title="Baustellen-Catering in Berlin: der Imbisswagen auf Ihrer Baustelle"
        facts={FACTS}
      >
        <p className="text-lg md:text-xl leading-relaxed text-neutral-700">
          Wir bringen unseren Wagen auf Ihr Gelände und verkaufen dort Frühstück, Imbiss und warmes Mittagessen.
          Jeder holt sich in der Pause, was er möchte, und zahlt selbst.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <a href="#anfrage" className="c-btn">
            Imbisswagen anfragen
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

      {/* ===== Preise am Wagen ===== */}
      <section id="preise" className="bg-warm-100 py-20 md:py-28 scroll-mt-16">
        <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
          <div className="lg:col-span-6 c-photo aspect-[4/3] self-start">
            <Image
              src="/images/catering/burger.png"
              alt="Burger mit Käse auf einem Holzbrett, daneben ein Bauhelm"
              fill
              sizes="(max-width: 1024px) 100vw, 588px"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <h2 className={H2}>Das gibt es am Wagen</h2>
            <dl className="mt-8 border-t border-neutral-300 tabular-nums">
              {[...SNACKS, { name: "Warmes Mittagsgericht", price: WARM_MEAL_PRICE }].map(({ name, price }) => (
                <div key={name} className="flex items-baseline justify-between gap-6 py-3 border-b border-neutral-300">
                  <dt className="text-lg text-neutral-900">{name}</dt>
                  <dd className="text-lg text-neutral-900 shrink-0">{formatCurrency(price)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-base leading-relaxed text-neutral-600">Richtpreise inkl. MwSt.</p>
            <div className="mt-2">
              <ArrowLink href={CATERING_PATHS.karte}>Ganze Speisekarte mit Fotos</ArrowLink>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Warme Küche und aktueller Plan der Kantine ===== */}
      <section className="py-20 md:py-28">
        <div className="c-wrap">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-4 mb-10 md:mb-14">
            <h2 className={`${H2} lg:col-span-6`}>Mittags gibt es auch Hausmannskost</h2>
            <p className="lg:col-span-5 lg:col-start-8 text-lg leading-relaxed text-neutral-700">
              Wir kochen in unserer Küche in Karlshorst. Welche Gerichte es am Wagen gibt, sprechen wir vorher mit
              Ihnen ab.
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 md:gap-x-6 gap-y-10">
            {WARM.map(({ dish, img }) => (
              <div key={dish}>
                <div className="c-photo aspect-[4/3]">
                  <Image src={img} alt={dish} fill sizes="(max-width: 1024px) 50vw, 282px" className="object-cover" />
                </div>
                <h3 className="font-sans text-lg font-medium leading-snug tracking-normal text-neutral-900 mt-4">
                  {dish}
                </h3>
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
            So kommt der Wagen auf Ihre Baustelle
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
            <h2 className={H2}>Als Set mit Getränk günstiger</h2>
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
        </div>
      </section>

      {/* ===== Gebiet ===== */}
      <section id="gebiet" className="bg-warm-100 py-20 md:py-28 scroll-mt-16">
        <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
          <div className="lg:col-span-5">
            <h2 className={H2}>Wo wir den Wagen aufstellen</h2>
            <p className="mt-6 text-lg leading-relaxed text-neutral-700">
              Unsere Küche ist am Alten Flugplatz in Karlshorst, im Osten der Stadt. Der Wagen kann auf Baustellen
              in ganz Berlin und im angrenzenden Brandenburg stehen.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-neutral-700">
              Ihre Baustelle liegt weiter draußen? Fragen Sie trotzdem an.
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
            <h2 className={H2}>Das klären wir vorher</h2>
            <p className="mt-6 text-lg leading-relaxed text-neutral-700">
              Fünf Fragen, dann wissen wir, ob der Wagen zu Ihrer Baustelle passt.
            </p>
          </div>
          <LineList items={CLARIFY} className="lg:col-span-7 lg:col-start-6" />
        </div>
      </section>

      <FaqSection title="Häufige Fragen zum Baustellen-Catering" faqs={FAQS} />

      <InquirySection
        title="Imbisswagen anfragen"
        text="Schreiben Sie uns, wo die Baustelle liegt, wie viele Leute dort arbeiten und ab wann der Wagen kommen soll. Wir melden uns und besprechen den Rest."
        whatsappText={WHATSAPP_TEXT}
        kind="wagen"
      />
    </CateringShell>
  );
}

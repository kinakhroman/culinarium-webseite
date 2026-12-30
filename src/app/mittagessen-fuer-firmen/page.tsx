import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CateringShell } from "@/components/catering/shell";
import { ArrowLink, CateringHero, FaqSection, H2, H3, InquirySection, JsonLd, LineList } from "@/components/catering/blocks";
import { BUFFET, CATERING_PATHS, breadcrumbJsonLd, buffetPrice, faqJsonLd, serviceJsonLd, type Faq } from "@/lib/catering";
import { cateringMetadata } from "@/lib/catering-metadata";

const PATH = CATERING_PATHS.firmen;
const DESCRIPTION =
  "Mittagessen für Firmen in Berlin: frisch gekocht in Karlshorst, online bestellen und ab 50 € liefern lassen, abholen oder als Buffet ab 15 Personen.";

export const metadata = cateringMetadata({
  title: "Mittagessen für Firmen und Büros in Berlin | Culinarium",
  description: DESCRIPTION,
  image: "/images/menu/hero-bright.png",
  imageAlt: "Gedeckter Tisch mit Schnitzel, Suppe, Curry, Salat und Brot",
});

const OPTIONS = [
  {
    title: "Online bestellen",
    text: "Gut für das Mittagessen im Team oder eine Besprechung.",
    points: [
      "Gerichte aus Wochenplan und Speisekarte wählen",
      "Lieferung ab 50 € Bestellwert, Liefergebühr 3,50 €",
      "Uhrzeit selbst festlegen, online bezahlen",
      "Kein Kundenkonto nötig",
    ],
  },
  {
    title: "In die Kantine kommen",
    text: "Gut, wenn Sie in Karlshorst oder in der Nähe arbeiten.",
    points: [
      "Montag bis Freitag von 6 bis 14 Uhr",
      "Mittagsgericht ab 6,90 €",
      "Vor Ort essen oder mitnehmen",
      "Für die Abholung online vorbestellen",
    ],
  },
];

const euro = (n: number, digits = 0) =>
  n.toLocaleString("de-DE", { minimumFractionDigits: digits, maximumFractionDigits: digits });

const BUFFET_ROWS = [15, 20, 30].map((people) => {
  const total = buffetPrice(people);
  return { people, perPerson: euro(total / people, 2), total: euro(total) };
});

const BUFFET_INCLUDES = [
  "Zwei Gerichte, eins davon vegetarisch",
  "Buffet mit Warmhaltegeräten",
  "Geschirr und Besteck",
  "Lieferung, Aufbau, Abholung und Spülen",
  "Allergene schriftlich zu jedem Gericht",
];

const BUFFET_DISHES = [
  {
    title: "Mit Fleisch",
    text: "Rindergulasch mit Nudeln, Hähnchen in Currysauce mit Reis, gefüllte Paprika mit Hackfleisch und Reis",
  },
  {
    title: "Vegetarisch",
    text: "Gemüse-Curry mit Reis, Gemüsegratin mit Kartoffeln, Ofengemüse mit Kartoffeln",
  },
];

const FAQS: Faq[] = [
  {
    q: "Was kostet das Mittagessen pro Person?",
    a: `Das Mittagsgericht aus dem Wochenplan kostet ab 6,90 €. Bei der Online-Bestellung kommen 3,50 € Liefergebühr für die ganze Bestellung dazu. Das Buffet mit Aufbau und Geschirr kostet für 20 Personen ${euro(buffetPrice(20))} € netto.`,
  },
  {
    q: "Ab wie vielen Personen liefern Sie?",
    a: `Online zählt der Bestellwert: Geliefert wird ab 50 €, das sind etwa acht Mittagsgerichte. Kleinere Bestellungen können Sie in unserer Kantine in Karlshorst abholen. Das Buffet gibt es ab ${BUFFET.minPeople} Personen.`,
  },
  {
    q: "Kann jeder im Team etwas anderes essen?",
    a: "Ja. Sie stellen die Bestellung aus den Gerichten des Tages und der Speisekarte zusammen. Vegetarische Gerichte sind auf der Speisekarte gekennzeichnet.",
  },
  {
    q: "Darf der Arbeitgeber das Essen bezuschussen?",
    a: "Ja. Für verbilligte Mahlzeiten gelten eigene Steuerregeln, bei denen der amtliche Sachbezugswert eine Rolle spielt. Er wird für jedes Jahr neu festgelegt. Wie Sie den Zuschuss am besten abrechnen, sagt Ihnen Ihre Lohnbuchhaltung oder Steuerberatung.",
  },
];

export default function FirmenPage() {
  return (
    <CateringShell>
      <JsonLd
        data={[
          serviceJsonLd({
            name: "Mittagessen für Firmen",
            serviceType: "Firmen-Catering, Mittagessen für Büros",
            description: DESCRIPTION,
            path: PATH,
            image: "/images/menu/hero-bright.png",
          }),
          breadcrumbJsonLd([
            { name: "Startseite", path: "" },
            { name: "Mittagessen für Firmen", path: PATH },
          ]),
          faqJsonLd(FAQS),
        ]}
      />
      <CateringHero
        image="/images/menu/hero-bright.png"
        alt="Gedeckter Tisch mit Schnitzel, Suppe, Curry, Salat und Brot"
        title="Mittagessen für Firmen und Büros in Berlin"
        facts={["Mittagsgericht ab 6,90 €", "Online ab 50 € Bestellwert", "Uhrzeit selbst wählen", "Montag bis Freitag"]}
      >
        <p className="text-lg md:text-xl leading-relaxed text-neutral-700">
          Keine eigene Kantine im Haus? Wir kochen jeden Werktag in Karlshorst und bringen Ihrem Team das
          Mittagessen ins Büro oder in die Werkstatt.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Link href="/bestellen" className="c-btn">
            Online bestellen
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <a href="#anfrage" className="c-btn c-btn--ghost">
            Frage stellen
          </a>
        </div>
      </CateringHero>

      <section className="py-20 md:py-28">
        <div className="c-wrap">
          <h2 className={`${H2} mb-10 md:mb-14`}>Bestellen oder vorbeikommen</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-12">
            {OPTIONS.map(({ title, text, points }) => (
              <div key={title}>
                <h3 className={H3}>{title}</h3>
                <p className="mt-2 mb-5 text-lg text-neutral-700">{text}</p>
                <ul className="border-t border-neutral-300">
                  {points.map((p) => (
                    <li key={p} className="py-4 text-lg leading-snug text-neutral-900 border-b border-neutral-300">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="buffet" className="pb-20 md:pb-28 scroll-mt-20">
        <div className="c-wrap">
          <div className="border-t border-neutral-300 pt-16 md:pt-20 max-w-3xl">
            <h2 className={H2}>Buffet für Besprechung oder Feier</h2>
            <p className="mt-6 text-lg leading-relaxed text-neutral-700">
              Ab {BUFFET.minPeople} Personen liefern wir warmes Essen im Berliner Osten, bauen das Buffet bei Ihnen auf
              und holen am selben Tag alles wieder ab. Bitte fragen Sie fünf Werktage vorher an.
            </p>
          </div>
          <div className="mt-10 md:mt-14 grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-12">
            <div>
              <h3 className={`${H3} mb-5`}>Im Preis enthalten</h3>
              <LineList items={BUFFET_INCLUDES} />
            </div>
            <div>
              <h3 className={`${H3} mb-5`}>Preise für Firmen, netto</h3>
              <table className="w-full text-left text-lg border-t border-neutral-300">
                <thead>
                  <tr className="border-b border-neutral-300 text-base text-neutral-600">
                    <th scope="col" className="py-3 font-normal">Personen</th>
                    <th scope="col" className="py-3 font-normal text-right">je Person</th>
                    <th scope="col" className="py-3 font-normal text-right">gesamt</th>
                  </tr>
                </thead>
                <tbody>
                  {BUFFET_ROWS.map(({ people, perPerson, total }) => (
                    <tr key={people} className="border-b border-neutral-300">
                      <th scope="row" className="py-4 font-normal text-neutral-900">{people}</th>
                      <td className="py-4 text-right tabular-nums text-neutral-700">{perPerson} €</td>
                      <td className="py-4 text-right tabular-nums font-medium text-neutral-900">{total} €</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-5 text-lg text-neutral-900">Jede weitere Person kostet {BUFFET.perPerson} €.</p>
              <p className="mt-2 text-base leading-relaxed text-neutral-600">
                Alle Preise zuzüglich Umsatzsteuer. Getränke auf Wunsch gegen Aufpreis.
              </p>
            </div>
          </div>
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-8">
            {BUFFET_DISHES.map(({ title, text }) => (
              <div key={title}>
                <h3 className={H3}>{title}</h3>
                <p className="mt-2 text-lg leading-relaxed text-neutral-700">{text}</p>
              </div>
            ))}
          </div>
          <a href="#anfrage" className="c-btn mt-10">
            Buffet anfragen
          </a>
        </div>
      </section>

      <section className="bg-warm-100 py-20 md:py-28">
        <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
          <div className="lg:col-span-6 c-photo aspect-[4/3] self-start">
            <Image
              src="/images/menu/koenigsberger-klopse.png"
              alt="Königsberger Klopse mit Kartoffeln"
              fill
              sizes="(max-width: 1024px) 100vw, 588px"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <h2 className={H2}>Kantinenessen ohne eigene Kantine</h2>
            <p className="mt-6 text-lg leading-relaxed text-neutral-700">
              Auf unserem Wochenplan steht Hausmannskost, die sich jede Woche ändert: Gulasch, Schnitzel, gefüllte
              Paprika, Hähnchen. Den Plan sehen Sie vorher online, mit Preisen und Allergenen.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-neutral-700">
              Sie können den Plan ans Team weiterleiten, die Wünsche sammeln und eine gemeinsame Bestellung
              aufgeben.
            </p>
            <div className="mt-6 flex flex-col items-start">
              <ArrowLink href="/wochenplan">Wochenplan ansehen</ArrowLink>
              <ArrowLink href="/speisekarte">Speisekarte der Kantine</ArrowLink>
            </div>
          </div>
        </div>
      </section>

      <FaqSection title="Fragen von Firmen" faqs={FAQS} />

      <InquirySection
        title="Fragen zum Essen für Ihr Team"
        text="Sie möchten ein Buffet anfragen oder etwas wissen, bevor Sie bestellen? Schreiben Sie uns oder rufen Sie an."
        whatsappText="Hallo Culinarium, wir interessieren uns für Mittagessen für unsere Firma."
        kind="buero"
      />
    </CateringShell>
  );
}

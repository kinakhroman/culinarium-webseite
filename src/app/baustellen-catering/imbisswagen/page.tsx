import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { CateringShell } from "@/components/catering/shell";
import {
  ArrowLink,
  CateringHero,
  FaqSection,
  H2,
  InquirySection,
  JsonLd,
  LineList,
} from "@/components/catering/blocks";
import {
  CATERING_PATHS,
  SETS,
  SNACKS,
  breadcrumbJsonLd,
  faqJsonLd,
  serviceJsonLd,
  type Faq,
} from "@/lib/catering";
import { cateringMetadata } from "@/lib/catering-metadata";
import { formatCurrency } from "@/lib/utils";

const PATH = CATERING_PATHS.wagen;
const DESCRIPTION =
  "Imbisswagen für große Baustellen in Berlin und Brandenburg: Wir stellen den Wagen aufs Gelände, jeder zahlt selbst, bar oder mit Karte. Jetzt Termin anfragen.";

export const metadata = cateringMetadata({
  title: "Imbisswagen für die Baustelle in Berlin | Culinarium",
  description: DESCRIPTION,
  image: "/images/catering/truck.png",
  imageAlt: "Imbisswagen mit offener Verkaufsklappe zwischen Baukränen",
});

const COMPARE = [
  { point: "Passt zu", wagen: "großen Baustellen mit vielen Firmen", lieferung: "einzelnen Firmen und Kolonnen" },
  { point: "Bestellung", wagen: "jeder am Wagen", lieferung: "einer für alle, bis 16 Uhr am Vortag" },
  { point: "Bezahlung", wagen: "jeder selbst, bar oder mit Karte", lieferung: "Sammelrechnung, Paket oder Abo" },
  { point: "Was Sie stellen", wagen: "den Standplatz", lieferung: "einen Ansprechpartner am Tor" },
];

const CLARIFY = [
  "Wie viele Leute arbeiten auf der Baustelle, und wie lange läuft sie noch?",
  "Wo kann der Wagen stehen, und wie kommt er dorthin?",
  "Gibt es am Standplatz Strom und Wasser?",
  "An welchen Tagen und zu welchen Pausenzeiten soll der Wagen da sein?",
  "Wer erlaubt das Aufstellen: Bauherr, Generalunternehmer oder Grundstückseigentümer?",
];

const FAQS: Faq[] = [
  {
    q: "Was kostet der Imbisswagen den Bauherrn?",
    a: "Das Essen zahlt jeder selbst am Wagen, dafür brauchen Sie keine Sammelrechnung. Zu welchen Bedingungen wir den Wagen aufstellen, hängt von Standort, Dauer und Zahl der Leute ab. Das klären wir mit Ihnen im Angebot.",
  },
  {
    q: "Ab wie vielen Leuten lohnt sich der Wagen?",
    a: "Er passt am besten, wenn viele Firmen gleichzeitig auf der Baustelle arbeiten. Für eine einzelne Kolonne ist die Lieferung meist einfacher. Nennen Sie uns die ungefähre Zahl, dann schlagen wir Ihnen das Passende vor.",
  },
  {
    q: "Kann man am Wagen mit Karte zahlen?",
    a: "Ja, bar oder mit Karte.",
  },
  {
    q: "Braucht der Imbisswagen eine Genehmigung?",
    a: "Auf dem Baustellengelände muss vor allem der Eigentümer oder Bauherr einverstanden sein. Soll der Wagen auf öffentlichem Straßenland stehen, kann eine Sondernutzungserlaubnis nötig sein. Am besten planen Sie den Platz deshalb innerhalb des Bauzauns.",
  },
  {
    q: "Was gibt es am Wagen zu essen?",
    a: "Belegte Brötchen und Kaffee am Morgen, dazu Bulette, Würstchen, Currywurst, Burger und Pommes. Die Auswahl stimmen wir mit Ihnen ab.",
  },
];

export default function ImbisswagenPage() {
  return (
    <CateringShell>
      <JsonLd
        data={[
          serviceJsonLd({
            name: "Imbisswagen für die Baustelle",
            serviceType: "Imbisswagen, mobile Baustellenverpflegung",
            description: DESCRIPTION,
            path: PATH,
            image: "/images/catering/truck.png",
          }),
          breadcrumbJsonLd([
            { name: "Startseite", path: "" },
            { name: "Baustellen-Catering", path: CATERING_PATHS.baustelle },
            { name: "Imbisswagen", path: PATH },
          ]),
          faqJsonLd(FAQS),
        ]}
      />
      <CateringHero
        image="/images/catering/truck.png"
        alt="Imbisswagen mit offener Verkaufsklappe zwischen Baukränen"
        title="Imbisswagen für Ihre Baustelle in Berlin und Brandenburg"
        facts={["Steht auf Ihrem Gelände", "Jeder zahlt selbst", "Bar oder mit Karte", "Sie stellen nur den Platz"]}
      >
        <p className="text-lg md:text-xl leading-relaxed text-neutral-700">
          Wenn viele Firmen gleichzeitig bauen, will keiner die Bestellungen für alle sammeln. Dann stellen wir
          einen Wagen aufs Gelände, und jeder holt sich in der Pause, was er möchte.
        </p>
        <a href="#anfrage" className="c-btn mt-6">
          Imbisswagen anfragen
          <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
      </CateringHero>

      <section className="py-20 md:py-28">
        <div className="c-wrap">
          <h2 className={`${H2} mb-10 md:mb-14 max-w-3xl`}>Wagen oder Lieferung: was passt zu Ihrer Baustelle?</h2>
          {/* Am Handy untereinander, ab Tablet als Tabelle */}
          <table className="w-full text-left text-lg max-md:block">
            <thead className="max-md:sr-only">
              <tr className="border-b border-neutral-900">
                <td className="py-4 w-1/4" />
                <th scope="col" className="py-4 pr-6 font-heading text-2xl font-medium">Imbisswagen</th>
                <th scope="col" className="py-4 font-heading text-2xl font-medium">Lieferung</th>
              </tr>
            </thead>
            <tbody className="max-md:block">
              {COMPARE.map((row) => (
                <tr key={row.point} className="border-b border-neutral-300 max-md:block max-md:py-5">
                  <th scope="row" className="py-4 pr-6 font-normal text-base text-neutral-600 align-baseline max-md:block max-md:py-0 max-md:mb-2">
                    {row.point}
                  </th>
                  <td className="py-4 pr-6 text-neutral-900 align-baseline max-md:block max-md:py-1">
                    <span className="md:hidden font-medium">Wagen: </span>
                    {row.wagen}
                  </td>
                  <td className="py-4 text-neutral-900 align-baseline max-md:block max-md:py-1">
                    <span className="md:hidden font-medium">Lieferung: </span>
                    {row.lieferung}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-8">
            <ArrowLink href={CATERING_PATHS.baustelle}>Mehr zur Lieferung auf die Baustelle</ArrowLink>
          </div>
        </div>
      </section>

      <section className="bg-warm-100 py-20 md:py-28">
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
              {SNACKS.map(({ name, price }) => (
                <div key={name} className="flex items-baseline justify-between gap-6 py-3 border-b border-neutral-300">
                  <dt className="text-lg text-neutral-900">{name}</dt>
                  <dd className="text-lg text-neutral-900 shrink-0">{formatCurrency(price)}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-base leading-relaxed text-neutral-600">
              Richtpreise inkl. MwSt. Als Set mit Getränk wird es günstiger, zum Beispiel das {SETS[2].name} für{" "}
              {formatCurrency(SETS[2].price)}.
            </p>
            <div className="mt-4">
              <ArrowLink href={CATERING_PATHS.karte}>Ganze Speisekarte</ArrowLink>
            </div>
          </div>
        </div>
      </section>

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

      <FaqSection title="Fragen zum Imbisswagen" faqs={FAQS} />

      <InquirySection
        title="Imbisswagen anfragen"
        text="Schreiben Sie uns, wo die Baustelle liegt, wie viele Leute dort arbeiten und ab wann der Wagen kommen soll. Wir melden uns und besprechen den Rest."
        whatsappText="Hallo Culinarium, wir interessieren uns für einen Imbisswagen auf unserer Baustelle."
        kind="wagen"
      />
    </CateringShell>
  );
}

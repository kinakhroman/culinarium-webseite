import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { CateringShell } from "@/components/catering/shell";
import { ArrowLink, H2, H3, JsonLd, LineList } from "@/components/catering/blocks";
import { CATERING_PATHS, breadcrumbJsonLd } from "@/lib/catering";
import { cateringMetadata } from "@/lib/catering-metadata";
import { SITE_URL } from "@/lib/seo";

const PATH = CATERING_PATHS.ratgeber;
const TITLE = "Verpflegung auf der Baustelle: Pausen, Regeln, Checkliste";
const DESCRIPTION =
  "Wie lang muss die Pause sein, was muss der Arbeitgeber auf der Baustelle stellen und wie kommt warmes Essen an? Mit Checkliste und Bestellvorlage für Poliere.";
const PUBLISHED = "2026-12-24";

export const metadata = cateringMetadata({
  title: TITLE,
  description: DESCRIPTION,
  image: "/images/catering/essen.png",
  imageAlt: "Bulette, Bratwurst und Pommes auf einem Pappteller",
});

const SOURCES = [
  { label: "Arbeitszeitgesetz, § 4 Ruhepausen", href: "https://www.gesetze-im-internet.de/arbzg/__4.html" },
  {
    label: "Arbeitsstättenverordnung, Anhang, Nr. 4.2 und 5.2",
    href: "https://www.gesetze-im-internet.de/arbst_ttv_2004/anhang.html",
  },
  {
    label: "Bundesinstitut für Risikobewertung: Heißhalten von Speisen",
    href: "https://www.bfr.bund.de/cm/343/schutz-vor-lebensmittelbedingten-erkrankungen-beim-heisshalten-von-speisen-aktualisiert.pdf",
  },
];

const BREAKS = [
  { time: "Bis 6 Stunden", pause: "keine Pause vorgeschrieben" },
  { time: "Mehr als 6 bis 9 Stunden", pause: "mindestens 30 Minuten" },
  { time: "Mehr als 9 Stunden", pause: "mindestens 45 Minuten" },
];

const WAYS = [
  {
    title: "Selbst mitbringen",
    text: "Kostet am wenigsten und klappt überall. Warm wird das Essen nur, wenn es auf der Baustelle eine Mikrowelle oder Kochplatte gibt. Im Sommer braucht es einen Kühlschrank.",
  },
  {
    title: "Zum Imbiss oder Bäcker fahren",
    text: "Geht gut, wenn etwas in der Nähe ist. Liegt die Baustelle weit draußen, frisst der Weg die Pause auf, und wer für alle fährt, fehlt so lange auf der Baustelle.",
  },
  {
    title: "Essen liefern lassen",
    text: "Einer sammelt am Vortag die Bestellungen, am nächsten Tag kommt alles auf einmal. Das passt für einzelne Firmen und Kolonnen. Die Zahl der Essen muss am Vortag stehen.",
  },
  {
    title: "Imbisswagen aufstellen",
    text: "Jeder kauft selbst, niemand muss sammeln. Das lohnt sich erst, wenn viele Leute auf der Baustelle sind, und es braucht einen befestigten Platz.",
  },
];

const CHECKLIST = [
  "Pausenzeit festlegen und an alle weitergeben",
  "Klären, wer bestellt und wer ihn vertritt",
  "Abfragen, wer vegetarisch isst, kein Schwein isst oder Allergien hat",
  "Übergabeort bestimmen: Tor, Container oder Pausenraum",
  "Handynummer für den Fahrer hinterlegen",
  "Für Tische, Sitzplätze und eine Waschgelegenheit sorgen",
  "Trinkwasser bereitstellen, im Sommer mehr davon",
  "Festlegen, wer zahlt: die Firma, jeder selbst oder beide anteilig",
  "Müllsäcke für Verpackungen hinstellen",
];

export default function RatgeberPage() {
  return (
    <CateringShell inquiryHref={`${CATERING_PATHS.baustelle}#anfrage`}>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: TITLE,
            description: DESCRIPTION,
            image: `${SITE_URL}/images/catering/essen.png`,
            datePublished: PUBLISHED,
            dateModified: PUBLISHED,
            inLanguage: "de",
            mainEntityOfPage: `${SITE_URL}${PATH}`,
            author: { "@id": `${SITE_URL}/#restaurant` },
            publisher: { "@id": `${SITE_URL}/#restaurant` },
          },
          breadcrumbJsonLd([
            { name: "Startseite", path: "" },
            { name: "Baustellen-Catering", path: CATERING_PATHS.baustelle },
            { name: "Ratgeber", path: PATH },
          ]),
        ]}
      />

      <article>
        <header className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6 pt-10 md:pt-16 pb-12 md:pb-16">
          <h1 className="lg:col-span-7 font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900">
            Verpflegung auf der Baustelle: Pausen, Regeln und Checkliste
          </h1>
          <div className="lg:col-span-5 lg:pt-2">
            <p className="text-lg md:text-xl leading-relaxed text-neutral-700">
              Für Poliere, Bauleiter und Chefs kleiner Baufirmen: was das Gesetz zur Pause sagt, welche Wege es zum
              warmen Essen gibt und woran man vor dem ersten Tag denken sollte.
            </p>
            <p className="mt-4 text-base text-neutral-600">
              Stand: <time dateTime={PUBLISHED}>Dezember 2026</time>
            </p>
          </div>
        </header>

        <nav className="c-wrap" aria-label="Inhalt">
          <ul className="flex flex-wrap gap-x-8 gap-y-1 border-y border-neutral-300 py-4">
            {[
              ["#pausen", "Pausenzeiten"],
              ["#pflichten", "Pflichten des Arbeitgebers"],
              ["#wege", "Vier Wege zum Essen"],
              ["#warm", "Essen warm halten"],
              ["#checkliste", "Checkliste"],
              ["#vorlage", "Bestellvorlage"],
            ].map(([href, label]) => (
              <li key={href}>
                <a href={href} className="inline-block py-2 text-base text-neutral-900">
                  <span className="c-link">{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <section id="pausen" className="py-16 md:py-24 scroll-mt-16">
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
            <div className="lg:col-span-5">
              <h2 className={H2}>Wie lang muss die Pause sein?</h2>
              <p className="mt-6 text-lg leading-relaxed text-neutral-700">
                Das regelt § 4 des Arbeitszeitgesetzes. Die Pause muss im Voraus feststehen und darf aufgeteilt
                werden, jeder Teil muss aber mindestens 15 Minuten dauern. Länger als sechs Stunden am Stück darf
                niemand ohne Pause arbeiten.
              </p>
              <p className="mt-4 text-lg leading-relaxed text-neutral-700">
                Tarifverträge können zusätzliche Regeln enthalten.
              </p>
            </div>
            <table className="lg:col-span-6 lg:col-start-7 w-full self-start text-left text-lg border-t border-neutral-300">
              <thead className="sr-only">
                <tr>
                  <th scope="col">Arbeitszeit am Tag</th>
                  <th scope="col">Ruhepause</th>
                </tr>
              </thead>
              <tbody>
                {BREAKS.map(({ time, pause }) => (
                  <tr key={time} className="border-b border-neutral-300">
                    <th scope="row" className="py-4 pr-6 font-normal text-neutral-700 align-baseline">{time}</th>
                    <td className="py-4 font-medium text-neutral-900 align-baseline">{pause}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="pflichten" className="bg-warm-100 py-16 md:py-24 scroll-mt-16">
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
            <div className="lg:col-span-6">
              <h2 className={H2}>Was der Arbeitgeber stellen muss</h2>
              <p className="mt-6 text-lg leading-relaxed text-neutral-700">
                Ein warmes Mittagessen gehört nicht zu den Pflichten. Die Arbeitsstättenverordnung verlangt auf
                Baustellen aber, dass die Leute geschützt essen können. Dazu gehören:
              </p>
              <LineList
                className="mt-6"
                items={[
                  "Ein Platz, an dem man Mahlzeiten essen und bei Bedarf auch zubereiten kann",
                  "Trinkwasser oder ein anderes alkoholfreies Getränk in der Nähe der Arbeitsplätze",
                  "Schutz vor dem Wetter, um sich umzuziehen, zu waschen und aufzuwärmen",
                ]}
              />
              <p className="mt-6 text-lg leading-relaxed text-neutral-700">
                Allgemein gilt: Bei mehr als zehn Beschäftigten muss es einen Pausenraum oder einen Pausenbereich
                geben, mit genug Tischen und Sitzplätzen mit Rückenlehne. Was für Ihre Baustelle gilt, klären Sie
                am besten mit der Fachkraft für Arbeitssicherheit oder dem SiGeKo.
              </p>
            </div>
            <div className="lg:col-span-5 lg:col-start-8 c-photo aspect-[4/3] self-start">
              <Image
                src="/images/catering/essen.png"
                alt="Bulette, Bratwurst und Pommes auf einem Pappteller"
                fill
                sizes="(max-width: 1024px) 100vw, 486px"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <section id="wege" className="py-16 md:py-24 scroll-mt-16">
          <div className="c-wrap">
            <h2 className={`${H2} mb-10 md:mb-14`}>Vier Wege zum Essen auf der Baustelle</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-10">
              {WAYS.map(({ title, text }) => (
                <div key={title} className="border-t border-neutral-300 pt-5">
                  <h3 className={H3}>{title}</h3>
                  <p className="mt-3 text-lg leading-relaxed text-neutral-700 max-w-xl">{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 flex flex-col sm:flex-row gap-x-8">
              <ArrowLink href={CATERING_PATHS.baustelle}>Lieferung auf die Baustelle</ArrowLink>
              <ArrowLink href={CATERING_PATHS.wagen}>Imbisswagen für die Baustelle</ArrowLink>
            </div>
          </div>
        </section>

        <section id="warm" className="bg-warm-100 py-16 md:py-24 scroll-mt-16">
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6">
            <h2 className={`${H2} lg:col-span-5`}>Warmes Essen muss heiß bleiben</h2>
            <div className="lg:col-span-6 lg:col-start-7 space-y-4 text-lg leading-relaxed text-neutral-700">
              <p>
                Das Bundesinstitut für Risikobewertung empfiehlt, erhitzte Speisen bis zum Essen überall auf
                mindestens 60 Grad zu halten. In lauwarmem Essen können sich Keime vermehren.
              </p>
              <p>
                Für die Baustelle heißt das: Die Lieferung sollte zur Pause kommen und nicht eine Stunde vorher.
                Behälter bleiben zu, bis gegessen wird. Verschiebt sich die Pause, rufen Sie den Lieferdienst an,
                bevor er losfährt.
              </p>
            </div>
          </div>
        </section>

        <section id="checkliste" className="py-16 md:py-24 scroll-mt-16">
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
            <h2 className={`${H2} lg:col-span-4`}>Checkliste vor dem ersten Tag</h2>
            <LineList items={CHECKLIST} className="lg:col-span-7 lg:col-start-6" />
          </div>
        </section>

        <section id="vorlage" className="bg-warm-100 py-16 md:py-24 scroll-mt-16">
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
            <div className="lg:col-span-4">
              <h2 className={H2}>Vorlage für die Bestellung</h2>
              <p className="mt-6 text-lg leading-relaxed text-neutral-700">
                Zum Kopieren in WhatsApp oder in eine E-Mail. Je vollständiger die Nachricht, desto weniger
                Rückfragen.
              </p>
            </div>
            <blockquote className="lg:col-span-7 lg:col-start-6 bg-warm-50 p-6 md:p-10 text-lg leading-relaxed text-neutral-900 whitespace-pre-line">
              {`Hallo, wir brauchen morgen Mittagessen:

Baustelle: Musterstraße 1, Tor 2
Uhrzeit: 12:00 Uhr
Anzahl: 12 Essen, davon 2 vegetarisch und 3 ohne Schwein
Allergien: 1 Person ohne Milch
Ansprechpartner vor Ort: Name und Handynummer
Rechnung an: Firma und Adresse`}
            </blockquote>
          </div>
        </section>
      </article>

      <section className="py-16 md:py-24">
        <div className="c-wrap">
          <h2 className={H3}>Quellen</h2>
          <ul className="mt-4 border-t border-neutral-300">
            {SOURCES.map(({ label, href }) => (
              <li key={href} className="border-b border-neutral-300">
                <a href={href} target="_blank" rel="noopener noreferrer" className="inline-block py-3 text-lg text-neutral-900">
                  <span className="c-link">{label}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-base text-neutral-600">Der Ratgeber ersetzt keine Rechtsberatung.</p>
        </div>
      </section>

      <section className="bg-brand py-20 md:py-28">
        <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8 lg:items-end">
          <h2 className="lg:col-span-7 font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-warm-50">
            Sollen wir für Ihre Baustelle kochen?
          </h2>
          <div className="lg:col-span-5">
            <p className="text-lg leading-relaxed text-warm-100">
              Wir liefern in Berlin und Brandenburg, ein warmes Mittagessen kostet als Richtpreis 6,00 €.
            </p>
            <a href={`${CATERING_PATHS.baustelle}#anfrage`} className="c-btn c-btn--light mt-6">
              Angebot anfragen
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </div>
      </section>
    </CateringShell>
  );
}

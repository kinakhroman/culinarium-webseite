import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Über uns: Kantine in Berlin-Karlshorst",
  description:
    "Das Culinarium am Biesenhorst kocht jeden Werktag frisch für Beschäftigte, Handwerker und Nachbarn in Berlin-Karlshorst. Wer wir sind und wie wir kochen.",
};

const VALUES = [
  { title: "Mit Liebe gekocht", desc: "Jedes Gericht wird mit Sorgfalt und Leidenschaft zubereitet." },
  { title: "Regional & Saisonal", desc: "Wir beziehen unsere Zutaten von regionalen Erzeugern." },
  { title: "Höchste Qualität", desc: "Frische und Geschmack haben bei uns oberste Priorität." },
  { title: "Für alle", desc: "Vegetarisch, vegan oder glutenfrei — wir haben für jeden etwas." },
  { title: "Pünktlich & zuverlässig", desc: "Bestellen Sie online und wir haben Ihr Essen zur Wunschzeit bereit." },
  { title: "Erfahrenes Team", desc: "Unsere Köche bringen jahrelange Erfahrung und Kreativität mit." },
];

export default function UeberUnsPage() {
  return (
    <div className="c-wrap py-12 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6 mb-12 md:mb-16">
        <h1 className="lg:col-span-6 font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900">
          Über das Culinarium am Biesenhorst
        </h1>
        <p className="lg:col-span-6 text-lg md:text-xl leading-relaxed text-neutral-700 lg:pt-2">
          Das Culinarium am Biesenhorst steht für frische, regionale Küche mit Herz und Leidenschaft. Jeden Tag
          kochen wir für Sie mit den besten Zutaten der Saison.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10 mb-20 md:mb-28">
        <div className="lg:col-span-6">
          <h2 className="font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900 mb-6">
            Unsere Philosophie
          </h2>
          <div className="space-y-4 text-lg leading-relaxed text-neutral-700 max-w-xl">
            <p>
              Im Culinarium am Biesenhorst vereinen wir Tradition und Modernität in unserer Küche. Unsere
              erfahrenen Köche bereiten täglich abwechslungsreiche Gerichte zu, die sowohl den Gaumen als auch
              das Auge erfreuen.
            </p>
            <p>
              Wir setzen auf regionale Lieferanten und saisonale Zutaten. Qualität, Frische und Nachhaltigkeit
              stehen bei uns an erster Stelle. Ob herzhaft oder vegetarisch — bei uns findet jeder sein
              Lieblingsgericht.
            </p>
            <p>
              Unser Ziel ist es, Ihnen jeden Tag ein Stück Genuss zu bieten — unkompliziert, lecker und zu
              fairen Preisen.
            </p>
          </div>
        </div>
        {/* Vorläufig ein Gericht-Foto – hier später ein echtes Foto aus Küche oder Kantine einsetzen */}
        <div className="lg:col-span-6 c-photo aspect-[4/3]">
          <Image
            src="/images/menu/koenigsberger-klopse.png"
            alt="Königsberger Klopse mit Kartoffeln, frisch angerichtet"
            fill
            sizes="(max-width: 1024px) 100vw, 588px"
            className="object-cover"
          />
        </div>
      </div>

      <h2 className="font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900 mb-8 md:mb-10">
        Worauf Sie sich verlassen können
      </h2>
      <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 border-t border-neutral-300 mb-12">
        {VALUES.map((value) => (
          <div key={value.title} className="py-6 border-b border-neutral-300">
            <dt className="text-lg font-medium text-neutral-900">{value.title}</dt>
            <dd className="text-base leading-relaxed text-neutral-700 mt-1">{value.desc}</dd>
          </div>
        ))}
      </dl>
      <Link href="/bestellen" className="c-btn">
        Mittagessen bestellen
      </Link>
    </div>
  );
}

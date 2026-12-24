import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { CateringInquiryForm } from "@/components/catering/inquiry-form";
import { PHONE_DISPLAY, PHONE_TEL, whatsappLink, type Faq } from "@/lib/catering";
import { jsonLdString } from "@/lib/seo";

export const H2 = "font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900";
export const H3 = "font-heading text-[22px] md:text-2xl leading-snug text-neutral-900";

export function JsonLd({ data }: { data: unknown[] }) {
  return (
    <>
      {data.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(d) }} />
      ))}
    </>
  );
}

export function ArrowLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 text-base text-neutral-900 py-2">
      <span className="c-link">{children}</span>
      <ArrowRight className="c-arrow h-4 w-4 shrink-0" aria-hidden />
    </Link>
  );
}

/** Kopf einer Catering-Seite: Foto über die ganze Breite, darunter Titel und Einstieg. */
export function CateringHero({
  image,
  alt,
  title,
  facts,
  photoClass = "md:h-[50vh] max-h-[500px]",
  photoPosition = "",
  photoNote,
  children,
}: {
  image: string;
  alt: string;
  title: string;
  facts: string[];
  /** Höhe des Fotos ab Tablet, falls ein Motiv mehr Platz braucht */
  photoClass?: string;
  photoPosition?: string;
  photoNote?: string;
  children: ReactNode;
}) {
  return (
    <section>
      <div className={`relative h-[34vh] min-h-[240px] overflow-hidden bg-warm-100 ${photoClass}`}>
        <Image src={image} alt={alt} fill priority sizes="100vw" className={`object-cover ${photoPosition} c-enter-photo`} />
      </div>
      {photoNote && <p className="c-wrap pt-3 text-sm text-neutral-600">{photoNote}</p>}
      <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6 pt-8 pb-12 md:pt-10 md:pb-16">
        <h1
          className="c-enter lg:col-span-7 font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900"
          style={{ animationDelay: "0.1s" }}
        >
          {title}
        </h1>
        <div className="c-enter lg:col-span-5 lg:pt-2" style={{ animationDelay: "0.2s" }}>
          {children}
        </div>
      </div>
      <ul className="c-wrap grid grid-cols-2 lg:grid-cols-4 gap-x-6 border-t border-neutral-300 pb-4">
        {facts.map((fact) => (
          <li key={fact} className="py-4 text-base text-neutral-900 border-b border-neutral-300 lg:border-b-0">
            {fact}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LineList({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`border-t border-neutral-300 ${className}`}>
      {items.map((item) => (
        <li key={item} className="py-4 text-lg leading-snug text-neutral-900 border-b border-neutral-300">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function FaqSection({ title, faqs }: { title: string; faqs: Faq[] }) {
  return (
    <section id="fragen" className="py-20 md:py-28 scroll-mt-20">
      <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
        <h2 className={`${H2} lg:col-span-4`}>{title}</h2>
        <div className="lg:col-span-7 lg:col-start-6 border-t border-neutral-300">
          {faqs.map(({ q, a }) => (
            <details key={q} className="c-faq border-b border-neutral-300">
              <summary className="flex items-start justify-between gap-6 py-5 cursor-pointer">
                <h3 className="font-sans text-lg font-medium leading-snug tracking-normal text-neutral-900">{q}</h3>
                <span className="c-faq__sign mt-1.5" aria-hidden />
              </summary>
              <p className="pb-6 pr-10 text-base md:text-lg leading-relaxed text-neutral-700">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function InquirySection({
  title,
  text,
  whatsappText,
  kind,
}: {
  title: string;
  text: string;
  whatsappText: string;
  kind: "wagen" | "buero";
}) {
  return (
    <section id="anfrage" className="bg-warm-100 py-20 md:py-28 scroll-mt-16">
      <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
        <div className="lg:col-span-5">
          <h2 className={H2}>{title}</h2>
          <p className="mt-6 text-lg leading-relaxed text-neutral-700 max-w-xl">{text}</p>
          <div className="mt-8 border-t border-neutral-300">
            <a
              href={`tel:${PHONE_TEL}`}
              className="flex items-baseline justify-between gap-6 py-4 border-b border-neutral-300"
            >
              <span className="text-base text-neutral-600">Anrufen, Mo bis Fr 6 bis 14 Uhr</span>
              <span className="text-lg font-medium text-neutral-900 shrink-0">
                <span className="c-link">{PHONE_DISPLAY}</span>
              </span>
            </a>
            <a
              href={whatsappLink(whatsappText)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-baseline justify-between gap-6 py-4 border-b border-neutral-300"
            >
              <span className="text-base text-neutral-600">Per WhatsApp schreiben</span>
              <span className="text-lg font-medium text-neutral-900 shrink-0">
                <span className="c-link">Chat öffnen</span>
              </span>
            </a>
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7 self-start">
          <CateringInquiryForm defaultKind={kind} />
        </div>
      </div>
    </section>
  );
}

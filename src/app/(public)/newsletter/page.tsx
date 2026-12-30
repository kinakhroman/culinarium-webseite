import type { Metadata } from "next";
import { NewsletterForm } from "@/components/features/newsletter-form";

export const metadata: Metadata = {
  title: "Wochenmenü per E-Mail",
  description:
    "Das Mittagsmenü der kommenden Woche aus dem Culinarium am Biesenhorst in Berlin-Karlshorst, einmal pro Woche per E-Mail.",
};

export default function NewsletterPage() {
  return (
    <div className="c-wrap py-12 md:py-16">
      <div className="max-w-xl">
        <h1 className="font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900">
          Das Wochenmenü per E-Mail
        </h1>
        <p className="mt-5 mb-10 text-lg md:text-xl leading-relaxed text-neutral-700">
          Einmal pro Woche, in der Regel am Freitag, schicken wir Ihnen, was wir in der nächsten Woche kochen.
        </p>
        <NewsletterForm />
      </div>
    </div>
  );
}

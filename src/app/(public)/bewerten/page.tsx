import type { Metadata } from "next";
import { ReviewForm } from "@/components/features/review-form";

export const metadata: Metadata = {
  title: "Bewertung schreiben",
  description: "Sagen Sie uns, wie es Ihnen im Culinarium am Biesenhorst geschmeckt hat.",
  robots: { index: false, follow: true },
};

export default function BewertenPage() {
  return (
    <div className="c-wrap py-12 md:py-16">
      <div className="max-w-xl">
        <h1 className="font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900">
          Wie war Ihr Essen?
        </h1>
        <p className="mt-5 mb-10 text-lg md:text-xl leading-relaxed text-neutral-700">
          Eine Minute genügt. Ihre Bewertung hilft anderen Gästen und unserer Küche.
        </p>
        <ReviewForm />
      </div>
    </div>
  );
}

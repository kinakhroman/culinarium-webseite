import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Star, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bewertungen unserer Gäste",
  description: "Was Gäste über Essen und Service im Culinarium am Biesenhorst in Berlin-Karlshorst sagen.",
};

async function getReviews() {
  try {
    return await db.review.findMany({
      where: { isVisible: true },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

function Stars({ rating, className }: { rating: number; className: string }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`${rating} von 5 Sternen`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          aria-hidden
          className={`${className} ${i < rating ? "text-primary fill-primary" : "text-neutral-300"}`}
        />
      ))}
    </div>
  );
}

export default async function BewertungenPage() {
  const reviews = await getReviews();
  const avgRating =
    reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  return (
    <div className="c-wrap py-12 md:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6 mb-12 md:mb-16">
        <h1 className="lg:col-span-6 font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900">
          Das sagen unsere Gäste
        </h1>
        <div className="lg:col-span-6 lg:pt-2">
          {reviews.length > 0 ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-lg text-neutral-700">
              <Stars rating={Math.round(avgRating)} className="h-5 w-5" />
              <span>
                {avgRating.toFixed(1).replace(".", ",")} von 5 aus {reviews.length}{" "}
                {reviews.length === 1 ? "Bewertung" : "Bewertungen"}
              </span>
            </div>
          ) : (
            <p className="text-lg md:text-xl leading-relaxed text-neutral-700">
              Hier stehen bald die ersten Bewertungen. Waren Sie schon bei uns essen? Dann schreiben Sie die erste.
            </p>
          )}
          <Link href="/bewerten" className="c-btn mt-6">
            Bewertung schreiben
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>

      {reviews.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-10">
          {reviews.map((review) => (
            <figure key={review.id} className="border-t border-neutral-300 pt-6">
              <Stars rating={review.rating} className="h-4 w-4" />
              <blockquote className="mt-4 text-lg leading-relaxed text-neutral-900">
                {review.title && <span className="block font-medium mb-1">{review.title}</span>}
                {review.comment}
              </blockquote>
              <figcaption className="mt-4 text-base text-neutral-600">
                {review.authorName ?? review.user?.name ?? "Gast"}, {formatDate(review.createdAt)}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

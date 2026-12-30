import { requireAdmin } from "@/lib/require-admin";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";
import { Star, MessageSquare, Printer } from "lucide-react";
import ReviewActions from "@/components/admin/review-actions";

export const dynamic = "force-dynamic";

async function getReviews() {
  try {
    return await db.review.findMany({
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

export default async function AdminBewertungenPage() {
  await requireAdmin("/admin/bewertungen");
  const reviews = await getReviews();
  const wartend = reviews.filter((r) => !r.isVisible).length;

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-bold text-neutral-800">Bewertungen</h1>
          <p className="text-sm text-neutral-500">
            {wartend} warten auf Freigabe, {reviews.length} gesamt
          </p>
        </div>
        <a
          href="/api/reviews/aushang"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-primary hover:bg-primary-dark px-4 py-2 rounded-full"
        >
          <Printer className="h-4 w-4" /> QR-Aushang drucken
        </a>
      </div>

      <p className="text-sm text-neutral-600 bg-white rounded-2xl border border-neutral-100 p-4 mb-6">
        Gäste scannen den QR-Code auf dem Aushang und schreiben ihre Bewertung auf{" "}
        <span className="font-medium">culinarium-berlin.de/bewerten</span>. Jede neue Bewertung erscheint
        erst auf der Webseite, wenn Sie sie hier freigeben.
      </p>

      {reviews.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-neutral-100">
          <MessageSquare className="h-12 w-12 text-neutral-300 mx-auto mb-3" />
          <p className="text-neutral-500">Noch keine Bewertungen.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={r.id}
              className={`bg-white rounded-2xl border p-5 ${
                r.isVisible ? "border-neutral-100" : "border-secondary/30"
              }`}
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {!r.isVisible && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-primary text-white">
                      Wartet
                    </span>
                  )}
                  <span className="font-semibold text-neutral-800">
                    {r.authorName ?? r.user?.name ?? "Gast"}
                  </span>
                  <span className="flex gap-0.5" role="img" aria-label={`${r.rating} von 5 Sternen`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        aria-hidden
                        className={`h-4 w-4 ${i < r.rating ? "text-primary fill-primary" : "text-neutral-200"}`}
                      />
                    ))}
                  </span>
                </div>
                <ReviewActions id={r.id} isVisible={r.isVisible} />
              </div>
              {r.title && <p className="font-medium text-neutral-700 mb-1">{r.title}</p>}
              <p className="text-sm text-neutral-600 whitespace-pre-wrap">{r.comment}</p>
              <p className="text-xs text-neutral-400 mt-3">{formatDateTime(r.createdAt)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

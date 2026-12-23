"use client";

import { useState } from "react";
import Link from "next/link";
import { Star, ArrowRight } from "lucide-react";

const LABELS = ["", "Nicht gut", "Geht so", "In Ordnung", "Gut", "Sehr gut"];

const FIELD =
  "w-full px-4 py-3 text-base text-neutral-900 bg-white border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary";

/** Bewertungsformular für Gäste ohne Konto. Wird über den QR-Code im Lokal geöffnet. */
export function ReviewForm() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (rating === 0) {
      setError("Bitte zuerst die Sterne antippen.");
      return;
    }
    setError("");
    setState("sending");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          comment: form.get("comment"),
          website: form.get("website"),
          rating,
        }),
      });
      if (res.ok) {
        setState("sent");
        return;
      }
      const data = await res.json().catch(() => null);
      setError(typeof data?.error === "string" ? data.error : "Das hat nicht geklappt. Bitte noch einmal versuchen.");
    } catch {
      setError("Keine Verbindung. Bitte noch einmal versuchen.");
    }
    setState("idle");
  }

  if (state === "sent") {
    return (
      <div role="status" className="border-t border-neutral-300 pt-8">
        <h2 className="font-heading text-[26px] md:text-[32px] leading-tight text-neutral-900">
          Danke für Ihre Bewertung
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-neutral-700">
          Wir lesen jede Bewertung und schalten sie danach auf der Webseite frei.
        </p>
        <Link href="/wochenplan" className="mt-6 inline-flex items-center gap-2 text-base text-neutral-900 py-2">
          <span className="c-link">Zum Wochenplan</span>
          <ArrowRight className="c-arrow h-4 w-4" aria-hidden />
        </Link>
      </div>
    );
  }

  const active = hover || rating;

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <fieldset>
        <legend className="block text-base font-medium text-neutral-900 mb-2">Wie hat es geschmeckt?</legend>
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer p-1.5 -m-0.5 rounded-lg has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/40">
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
              />
              <span className="sr-only">{n} von 5 Sternen</span>
              <Star
                aria-hidden
                onMouseEnter={() => setHover(n)}
                className={`h-10 w-10 transition-colors duration-150 ${
                  n <= active ? "text-primary fill-primary" : "text-neutral-300"
                }`}
              />
            </label>
          ))}
        </div>
        <p className="mt-2 text-base text-neutral-600 min-h-6" aria-live="polite">
          {LABELS[active]}
        </p>
      </fieldset>

      <div>
        <label htmlFor="review-comment" className="block text-base font-medium text-neutral-900 mb-2">
          Ihre Bewertung
        </label>
        <textarea
          id="review-comment"
          name="comment"
          required
          minLength={10}
          maxLength={800}
          rows={5}
          className={`${FIELD} resize-none`}
        />
        <p className="mt-2 text-sm text-neutral-600">Was hatten Sie, und wie war es?</p>
      </div>

      <div>
        <label htmlFor="review-name" className="block text-base font-medium text-neutral-900 mb-2">
          Ihr Name
        </label>
        <input
          id="review-name"
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={40}
          autoComplete="given-name"
          className={FIELD}
        />
        <p className="mt-2 text-sm text-neutral-600">
          Der Name steht später neben der Bewertung. Der Vorname genügt. Mehr dazu in der{" "}
          <Link href="/datenschutz" className="underline underline-offset-2">
            Datenschutzerklärung
          </Link>
          .
        </p>
      </div>

      {/* Köderfeld für Bots, für Menschen unsichtbar */}
      <div className="hidden" aria-hidden>
        <label htmlFor="review-website">Webseite</label>
        <input id="review-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {error && (
        <p role="alert" className="text-base text-primary-dark">
          {error}
        </p>
      )}

      <button type="submit" disabled={state === "sending"} className="c-btn w-full sm:w-auto disabled:opacity-60">
        {state === "sending" ? "Wird gesendet" : "Bewertung absenden"}
      </button>
    </form>
  );
}

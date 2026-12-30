"use client";

import { useState } from "react";
import Link from "next/link";
import { NEWSLETTER_CONSENT_TEXT } from "@/lib/constants";

/** Anmeldung zum Wochenmenü per E-Mail. Danach folgt die Bestätigungsmail. */
export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setState("sending");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/newsletter/anmelden", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website: form.get("website") }),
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
      <div role="status">
        <p className="font-heading text-2xl leading-tight text-neutral-900">Bitte sehen Sie in Ihr Postfach</p>
        <p className="mt-3 text-base leading-relaxed text-neutral-700">
          Wir haben eine E-Mail an <strong className="font-medium break-words">{email}</strong> geschickt. Die
          Anmeldung gilt erst, wenn Sie den Link darin bestätigen.
        </p>
        <p className="mt-3 text-base leading-relaxed text-neutral-700">
          Nichts angekommen? Sehen Sie bitte im Spam-Ordner nach. Haben Sie den Newsletter früher schon einmal
          abbestellt, schicken wir keine automatische E-Mail. Schreiben Sie uns dann kurz an{" "}
          <a href="mailto:info@culinarium-berlin.de" className="underline underline-offset-2">
            info@culinarium-berlin.de
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="newsletter-email" className="block text-base font-medium text-neutral-900 mb-2">
        Ihre E-Mail-Adresse
      </label>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          maxLength={190}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-describedby="newsletter-consent"
          className="c-field sm:flex-1"
        />
        <button type="submit" disabled={state === "sending"} className="c-btn disabled:opacity-60">
          {state === "sending" ? "Wird gesendet" : "Anmelden"}
        </button>
      </div>

      {/* Köderfeld für Bots, für Menschen unsichtbar */}
      <div className="hidden" aria-hidden>
        <label htmlFor="newsletter-website">Webseite</label>
        <input id="newsletter-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {error && (
        <p role="alert" className="mt-3 text-base text-primary-dark">
          {error}
        </p>
      )}

      <p id="newsletter-consent" className="mt-4 text-sm leading-relaxed text-neutral-600">
        {NEWSLETTER_CONSENT_TEXT} Mehr dazu in der{" "}
        <Link href="/datenschutz#newsletter" className="underline underline-offset-2">
          Datenschutzerklärung
        </Link>
        .
      </p>
    </form>
  );
}

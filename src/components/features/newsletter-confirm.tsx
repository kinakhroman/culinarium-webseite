"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Result = "confirmed" | "invalid" | "blocked" | "error";

const TEXTS: Record<Exclude<Result, "error">, { title: string; text: string }> = {
  confirmed: {
    title: "Danke, Sie sind angemeldet",
    text: "Das nächste Wochenmenü kommt in der Regel am Freitag. Abbestellen können Sie es in jeder E-Mail mit einem Klick.",
  },
  invalid: {
    title: "Dieser Link gilt nicht mehr",
    text: "Er ist abgelaufen oder unvollständig. Melden Sie sich bitte einfach noch einmal an.",
  },
  blocked: {
    title: "Diese Adresse ist abgemeldet",
    text: "Wir schreiben abgemeldete Adressen nicht wieder an. Möchten Sie das Wochenmenü doch bekommen, schreiben Sie uns kurz an info@culinarium-berlin.de.",
  },
};

export function NewsletterConfirm({ token }: { token: string }) {
  const [result, setResult] = useState<Result | null>(token ? null : "invalid");
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      const res = await fetch("/api/newsletter/bestaetigen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json().catch(() => null);
      setResult(data?.result in TEXTS ? data.result : "error");
    } catch {
      setResult("error");
    }
    setBusy(false);
  }

  const heading = "font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900";
  const lead = "mt-5 text-lg md:text-xl leading-relaxed text-neutral-700";

  if (result && result !== "error") {
    const t = TEXTS[result];
    const href = result === "invalid" ? "/newsletter" : "/wochenplan";
    return (
      <div role="status">
        <h1 className={heading}>{t.title}</h1>
        <p className={lead}>{t.text}</p>
        <Link href={href} className="mt-6 inline-flex items-center gap-2 text-base text-neutral-900 py-2">
          <span className="c-link">{result === "invalid" ? "Zur Anmeldung" : "Zum Wochenplan"}</span>
          <ArrowRight className="c-arrow h-4 w-4" aria-hidden />
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className={heading}>Wochenmenü per E-Mail bestätigen</h1>
      <p className={lead}>Mit einem Klick ist Ihre Anmeldung abgeschlossen.</p>
      <button type="button" onClick={confirm} disabled={busy} className="c-btn mt-8 disabled:opacity-60">
        {busy ? "Einen Moment" : "Anmeldung bestätigen"}
      </button>
      {result === "error" && (
        <p role="alert" className="mt-4 text-base text-primary-dark">
          Das hat nicht geklappt. Bitte in einer Minute noch einmal versuchen.
        </p>
      )}
    </div>
  );
}

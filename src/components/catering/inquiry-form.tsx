"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PREFILL_EVENT, type PrefillDetail } from "@/components/catering/price-calculator";
import { PHONE_DISPLAY, PHONE_TEL } from "@/lib/catering";

type FormState = "idle" | "sending" | "sent" | "error";

const KINDS = {
  lieferung: "Lieferung auf die Baustelle",
  wagen: "Imbisswagen auf der Baustelle",
  buero: "Mittagessen für Büro oder Firma",
  offen: "Weiß ich noch nicht",
} as const;

export function CateringInquiryForm({ defaultKind = "lieferung" }: { defaultKind?: keyof typeof KINDS }) {
  const [state, setState] = useState<FormState>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);

  // Werte aus dem Preisrechner übernehmen, ohne eigene Eingaben zu überschreiben.
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const { people, message } = (e as CustomEvent<PrefillDetail>).detail;
      const form = formRef.current;
      if (!form) return;
      const peopleField = form.elements.namedItem("people") as HTMLInputElement;
      const messageField = form.elements.namedItem("message") as HTMLTextAreaElement;
      peopleField.value = String(people);
      if (!messageField.value || messageField.dataset.auto === messageField.value) {
        messageField.value = message;
        messageField.dataset.auto = message;
      }
    };
    window.addEventListener(PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_EVENT, onPrefill);
  }, []);

  useEffect(() => {
    if (state === "sent") sentRef.current?.focus();
  }, [state]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");

    const fd = new FormData(e.currentTarget);
    const text = (name: string) => ((fd.get(name) as string) || "").trim() || undefined;
    const kind = KINDS[fd.get("kind") as keyof typeof KINDS];
    const data = {
      company: text("company"),
      contactName: text("contactName") ?? "",
      site: text("site") ?? "",
      people: text("people"),
      phone: text("phone") ?? "",
      email: text("email"),
      // Die Art der Anfrage steht vorn in der Nachricht: so kommt sie überall mit an.
      message: [`Gewünscht: ${kind}`, text("message")].filter(Boolean).join("\n"),
    };

    try {
      const res = await fetch("/api/catering-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="border-t border-neutral-900 pt-6">
        <h3
          ref={sentRef}
          tabIndex={-1}
          className="font-heading text-[28px] leading-tight text-neutral-900 focus:outline-none"
        >
          Ihre Anfrage ist da
        </h3>
        <p className="mt-4 text-lg leading-relaxed text-neutral-700">
          Vielen Dank. Wir melden uns in der Regel noch am selben Werktag und besprechen Mengen, Lieferzeit und
          Preis.
        </p>
        <button type="button" onClick={() => setState("idle")} className="c-btn c-btn--ghost mt-6">
          Weitere Anfrage senden
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
      <div>
        <Label name="kind">Worum geht es?</Label>
        <select id="kind" name="kind" defaultValue={defaultKind} className="c-field">
          {Object.entries(KINDS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Ansprechpartner" name="contactName" autoComplete="name" required minLength={2} />
        <Field label="Firma" name="company" autoComplete="organization" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Baustelle oder Adresse" name="site" placeholder="Straße oder Stadtteil" required minLength={2} />
        <Field label="Personen, ungefähr" name="people" inputMode="numeric" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field label="Telefon" name="phone" type="tel" autoComplete="tel" required minLength={5} />
        <Field label="E-Mail" name="email" type="email" autoComplete="email" />
      </div>
      <div>
        <Label name="message">Nachricht</Label>
        <textarea
          id="message"
          name="message"
          rows={3}
          placeholder="Ab wann, wie oft, besondere Wünsche"
          className="c-field"
        />
      </div>

      {state === "error" && (
        <p role="alert" className="text-base text-primary-dark">
          Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es noch einmal oder rufen Sie an:{" "}
          <a href={`tel:${PHONE_TEL}`} className="underline underline-offset-4">
            {PHONE_DISPLAY}
          </a>
        </p>
      )}

      <button type="submit" disabled={state === "sending"} className="c-btn w-full disabled:opacity-70">
        {state === "sending" ? "Wird gesendet" : "Unverbindlich anfragen"}
      </button>
      <p className="text-base text-neutral-600">
        Felder mit * brauchen wir für den Rückruf. Ihre Angaben nutzen wir nur für die Anfrage, mehr dazu im{" "}
        <Link href="/datenschutz" className="underline underline-offset-4">
          Datenschutz
        </Link>
        .
      </p>
    </form>
  );
}

function Label({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <label htmlFor={name} className="block text-base font-medium text-neutral-900 mb-1.5">
      {children}
    </label>
  );
}

function Field({ label, name, required, ...rest }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <Label name={name}>
        {label}
        {required && <span className="text-primary"> *</span>}
      </Label>
      <input id={name} name={name} required={required} className="c-field" {...rest} />
    </div>
  );
}

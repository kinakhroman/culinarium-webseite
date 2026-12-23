"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { SETS, WARM_MEAL_PRICE } from "@/lib/catering";
import { formatCurrency } from "@/lib/utils";

const CHOICES = [
  { name: "Warmes Mittagessen", price: WARM_MEAL_PRICE },
  ...SETS.map(({ name, price }) => ({ name, price })),
];

/** Name des Ereignisses, mit dem der Rechner das Anfrageformular vorausfüllt. */
export const PREFILL_EVENT = "catering:prefill";
export type PrefillDetail = { people: number; message: string };

/** Überschlag aus den Richtpreisen: Personen mal Preis mal Tage. */
export function PriceCalculator() {
  const [people, setPeople] = useState(12);
  const [days, setDays] = useState(5);
  const [choice, setChoice] = useState(0);

  const { name, price } = CHOICES[choice];
  const perDay = people * price;
  const dayWord = days === 1 ? "Tag" : "Tage";

  function prefill() {
    const detail: PrefillDetail = { people, message: `${name}, ${days} ${dayWord} pro Woche.` };
    window.dispatchEvent(new CustomEvent(PREFILL_EVENT, { detail }));
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
      <div className="lg:col-span-6 space-y-8">
        <div>
          <label htmlFor="rechner-personen" className="flex items-baseline justify-between text-lg text-neutral-900">
            Personen
            <span className="font-heading text-[28px] leading-none tabular-nums">{people}</span>
          </label>
          <input
            id="rechner-personen"
            type="range"
            min={5}
            max={100}
            value={people}
            onChange={(e) => setPeople(Number(e.target.value))}
            className="c-range mt-2"
          />
        </div>
        <div>
          <label htmlFor="rechner-essen" className="block text-lg text-neutral-900 mb-2">
            Essen
          </label>
          <select
            id="rechner-essen"
            value={choice}
            onChange={(e) => setChoice(Number(e.target.value))}
            className="c-field"
          >
            {CHOICES.map((c, i) => (
              <option key={c.name} value={i}>
                {c.name}, {formatCurrency(c.price)}
              </option>
            ))}
          </select>
        </div>
        <fieldset>
          <legend className="text-lg text-neutral-900 mb-2">Tage pro Woche</legend>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((d) => (
              <label
                key={d}
                className={`flex items-center justify-center min-h-12 rounded-md border text-lg tabular-nums cursor-pointer transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${
                  d === days
                    ? "bg-neutral-900 border-neutral-900 text-white"
                    : "border-neutral-400 text-neutral-900 hover:border-neutral-900"
                }`}
              >
                <input
                  type="radio"
                  name="rechner-tage"
                  value={d}
                  checked={d === days}
                  onChange={() => setDays(d)}
                  className="sr-only"
                />
                {d}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="lg:col-span-5 lg:col-start-8">
        <dl className="tabular-nums border-t border-neutral-300" aria-live="polite">
          <div className="flex items-baseline justify-between gap-6 py-4 border-b border-neutral-300">
            <dt className="text-lg text-neutral-700">Pro Person</dt>
            <dd className="text-lg text-neutral-900">{formatCurrency(price)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 py-4 border-b border-neutral-300">
            <dt className="text-lg text-neutral-700">Pro Tag</dt>
            <dd className="text-lg text-neutral-900">{formatCurrency(perDay)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-6 py-5 border-b border-neutral-300">
            <dt className="text-lg text-neutral-900">
              Pro Woche, {days} {dayWord}
            </dt>
            <dd className="font-heading text-[34px] md:text-[40px] leading-none text-primary">
              {formatCurrency(perDay * days)}
            </dd>
          </div>
        </dl>
        <a href="#anfrage" onClick={prefill} className="c-btn w-full sm:w-auto mt-6">
          Mit diesen Zahlen anfragen
          <ArrowRight className="h-4 w-4" aria-hidden />
        </a>
        <p className="mt-5 text-base leading-relaxed text-neutral-600">
          Überschlag aus unseren Richtpreisen inkl. MwSt. Lieferkosten, Mindestmenge und Mengenrabatt hängen von
          Ort und Menge ab, die nennen wir Ihnen im Angebot.
        </p>
      </div>
    </div>
  );
}

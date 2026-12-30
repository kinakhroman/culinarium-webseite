"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, CalendarClock, ExternalLink, Euro, Loader2, MapPin, Search } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { TENDER_RATINGS, type TenderRating } from "@/lib/kitchen-agent/assess";
import { docsLines, type DocsResult } from "@/lib/kitchen-agent/docs-result";
import { TENDER_STATUS, type TenderStatus } from "@/lib/kitchen-agent/status";

type Tender = {
  id: string;
  source: string;
  planned: boolean;
  title: string;
  buyer: string | null;
  place: string | null;
  summary: string | null;
  url: string;
  value: number | null;
  rating: string;
  reasons: string[];
  docs: DocsResult | null;
  status: string;
  note: string;
  published: string;
  deadline: string | null;
  deadlineTime: number | null;
  daysLeft: number | null;
  expired: boolean;
};

const RATING_STYLE: Record<string, string> = {
  GOOD: "bg-green-100 text-green-800",
  CHECK: "bg-amber-100 text-amber-800",
  HARD: "bg-neutral-100 text-neutral-600",
  NOREF: "bg-neutral-100 text-neutral-600",
};
const RATING_ORDER: Record<string, number> = { GOOD: 0, CHECK: 1, HARD: 2, NOREF: 3 };

const SOURCES: Record<string, string> = {
  BUND: "Bekanntmachungsservice des Bundes",
  BERLIN: "Vergabeplattform Berlin",
  KOOP: "Vergabekooperation Berlin",
};

const TABS = [
  { key: "open", label: "Offen" },
  { key: "work", label: "In Arbeit" },
  { key: "out", label: "Aussortiert" },
  { key: "done", label: "Erledigt" },
] as const;
type Tab = (typeof TABS)[number]["key"];

function tabOf(t: Tender): Tab {
  if (["OFFER", "SUBMITTED"].includes(t.status)) return "work";
  if (["WON", "LOST", "DISMISSED"].includes(t.status)) return "done";
  if (t.expired) return "done";
  if (t.status === "REVIEW") return "work";
  return t.rating === "NOREF" ? "out" : "open";
}

export default function TenderList({
  tenders,
  lastRun,
}: {
  tenders: Tender[];
  lastRun: { at: string; ok: boolean; message: string } | null;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("open");
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function search() {
    setSearching(true);
    setMessage(null);
    try {
      const res = await fetch("/api/cron/kitchen-tenders", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const reading = data.docsPending ? " Die Unterlagen werden noch gelesen, bitte in ein paar Minuten neu laden." : "";
        setMessage((data.created ? `${data.created} neue gefunden.` : "Nichts Neues gefunden.") + reading);
      } else {
        setMessage(
          data.errors ? "Nicht alle Quellen haben geantwortet. Bitte später noch einmal suchen." : "Suche fehlgeschlagen."
        );
      }
    } catch {
      setMessage("Suche fehlgeschlagen. Bitte später noch einmal versuchen.");
    }
    setSearching(false);
    router.refresh();
  }

  const shown = tenders
    .filter((t) => tabOf(t) === tab)
    .sort(
      (a, b) =>
        (RATING_ORDER[a.rating] ?? 3) - (RATING_ORDER[b.rating] ?? 3) ||
        (a.deadlineTime ?? 9e15) - (b.deadlineTime ?? 9e15)
    );

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-neutral-100 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-sm text-neutral-500">
          <p className="font-semibold text-neutral-800">Der Küchen-Agent sucht werktags von selbst</p>
          <p>Verlangen die Unterlagen Referenzen, steht der Auftrag unter „Aussortiert“.</p>
          <p>
            {lastRun ? `Letzte Suche: ${lastRun.at} Uhr` : "Noch keine Suche gelaufen"}
            {lastRun && !lastRun.ok && <span className="text-red-600"> (mit Fehlern)</span>}
          </p>
          {lastRun && !lastRun.ok && (
            <p className="text-xs text-red-600 whitespace-pre-line break-words">{lastRun.message}</p>
          )}
          {message && (
            <p role="status" className="text-primary font-medium mt-1">
              {message}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={search}
          disabled={searching}
          className="inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold text-sm px-5 py-2 rounded-lg hover:bg-primary-dark disabled:opacity-50 whitespace-nowrap"
        >
          {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {searching ? "Sucht …" : "Jetzt suchen"}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={tab === t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium",
              tab === t.key ? "bg-primary text-white" : "bg-white border border-neutral-200 text-neutral-600"
            )}
          >
            {t.label} ({tenders.filter((x) => tabOf(x) === t.key).length})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="text-center py-16 bg-white rounded-2xl border border-neutral-100 text-neutral-500">
          {tab === "open" ? "Zurzeit keine offenen Ausschreibungen." : "Hier steht noch nichts."}
        </p>
      ) : (
        shown.map((t) => <TenderCard key={t.id} tender={t} />)
      )}
    </div>
  );
}

function DocsBlock({ docs }: { docs: DocsResult }) {
  if (docs.status !== "OK") return <p className="mt-3 text-sm text-neutral-500">{docs.note}</p>;
  const { facts, files, skipped } = docs;
  return (
    <div className="mt-4 rounded-xl bg-neutral-50 p-4 text-sm text-neutral-700">
      <h3 className="font-semibold text-neutral-800">Aus den Unterlagen</h3>
      <p className="mt-1">{facts.summary}</p>
      <ul className="mt-2 space-y-1">
        {docsLines(docs).map((l) => (
          <li key={l} className="break-words">{l}</li>
        ))}
      </ul>
      {facts.references.quote && (
        <p className="mt-2 break-words text-neutral-500">
          Belegstelle: „{facts.references.quote}“ ({facts.references.source})
        </p>
      )}
      {facts.demands.length > 0 && (
        <>
          <p className="mt-3 font-medium text-neutral-800">Weitere Anforderungen</p>
          <ul className="mt-1 list-disc pl-5 space-y-1">
            {facts.demands.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-3 text-xs text-neutral-500 break-words">
        Von einer KI aus {files.length} {files.length === 1 ? "Datei" : "Dateien"} gelesen
        {skipped.length > 0 && `, nicht gelesen: ${skipped.join(", ")}`}. Vor einem Angebot bitte in den Unterlagen nachprüfen.
      </p>
    </div>
  );
}

function TenderCard({ tender: t }: { tender: Tender }) {
  const router = useRouter();
  const [note, setNote] = useState(t.note);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function save(data: { status?: string; note?: string }) {
    setBusy(true);
    setError(false);
    const res = await fetch(`/api/admin/tenders/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).catch(() => null);
    setBusy(false);
    if (res?.ok) router.refresh();
    else setError(true);
  }

  const urgent = !t.expired && t.daysLeft !== null && t.daysLeft <= 7;

  return (
    <article className="bg-white rounded-2xl border border-neutral-200 p-5">
      <div className="flex flex-wrap items-center gap-2 mb-2 text-xs font-semibold">
        <span className={cn("px-2.5 py-1 rounded-full", RATING_STYLE[t.rating])}>
          {TENDER_RATINGS[t.rating as TenderRating] ?? t.rating}
        </span>
        {t.planned && (
          <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800">Vorankündigung, noch kein Angebot möglich</span>
        )}
      </div>
      <h2 className="font-semibold text-neutral-800 break-words">{t.title}</h2>

      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-500 mt-2">
        {t.buyer && (
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 shrink-0" /> {t.buyer}
          </span>
        )}
        {t.place && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0" /> {t.place}
          </span>
        )}
        {t.value && (
          <span className="inline-flex items-center gap-1.5">
            <Euro className="h-3.5 w-3.5 shrink-0" /> geschätzt {formatCurrency(t.value)}
          </span>
        )}
        <span className={cn("inline-flex items-center gap-1.5", (urgent || t.expired) && "text-red-600 font-medium")}>
          <CalendarClock className="h-3.5 w-3.5 shrink-0" />
          {!t.deadline
            ? "Frist siehe Unterlagen"
            : t.expired
              ? `Frist abgelaufen am ${t.deadline} Uhr`
              : `Frist ${t.deadline} Uhr (noch ${t.daysLeft} ${t.daysLeft === 1 ? "Tag" : "Tage"})`}
        </span>
      </div>

      <ul className="mt-3 text-sm text-neutral-600 list-disc pl-5">
        {t.reasons.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>

      {t.docs && <DocsBlock docs={t.docs} />}

      {t.summary && (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-primary font-medium">Beschreibung</summary>
          <p className="mt-2 whitespace-pre-line break-words text-neutral-600">{t.summary}</p>
        </details>
      )}

      <div className="mt-4 pt-4 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-start gap-3">
        <select
          aria-label="Stand"
          value={t.status}
          disabled={busy}
          onChange={(e) => save({ status: e.target.value })}
          className="rounded-lg border border-neutral-200 px-3 py-2 text-sm"
        >
          {(Object.keys(TENDER_STATUS) as TenderStatus[]).map((s) => (
            <option key={s} value={s}>
              {TENDER_STATUS[s]}
            </option>
          ))}
        </select>
        <div className="flex-1">
          <textarea
            aria-label="Notiz"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={1}
            placeholder="Notiz"
            className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm"
          />
          {note !== t.note && (
            <button
              type="button"
              onClick={() => save({ note })}
              disabled={busy}
              className="mt-1 text-sm font-semibold text-primary disabled:opacity-50"
            >
              Notiz speichern
            </button>
          )}
          {error && <p className="text-sm text-red-600">Speichern fehlgeschlagen.</p>}
        </div>
        <a
          href={t.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 border border-primary/40 text-primary font-semibold text-sm px-4 py-2 rounded-lg hover:bg-primary hover:text-white whitespace-nowrap"
        >
          Unterlagen <ExternalLink className="h-4 w-4" />
        </a>
      </div>
      <p className="text-xs text-neutral-400 mt-3">
        Veröffentlicht am {t.published},{" "}
        {SOURCES[t.source] ?? t.source}
      </p>
    </article>
  );
}

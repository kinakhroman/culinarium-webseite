"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, EyeOff, Trash2, Loader2 } from "lucide-react";

export default function ReviewActions({ id, isVisible }: { id: string; isVisible: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function setVisible(next: boolean) {
    setBusy(true);
    const res = await fetch(`/api/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isVisible: next }),
    });
    setBusy(false);
    if (res.ok) router.refresh();
  }

  async function remove() {
    if (!confirm("Diese Bewertung wirklich löschen?")) return;
    setBusy(true);
    const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    setBusy(false);
    if (res.ok) router.refresh();
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      {busy && <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />}
      {isVisible ? (
        <button
          type="button"
          onClick={() => setVisible(false)}
          disabled={busy}
          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 bg-neutral-100 hover:bg-neutral-200 px-2.5 py-1 rounded-full disabled:opacity-50"
        >
          <EyeOff className="h-3.5 w-3.5" /> Ausblenden
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setVisible(true)}
          disabled={busy}
          className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-100 hover:bg-green-200 px-2.5 py-1 rounded-full disabled:opacity-50"
        >
          <Check className="h-3.5 w-3.5" /> Freigeben
        </button>
      )}
      <button
        type="button"
        onClick={remove}
        disabled={busy}
        className="inline-flex items-center text-neutral-400 hover:text-red-600 disabled:opacity-50"
        aria-label="Bewertung löschen"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

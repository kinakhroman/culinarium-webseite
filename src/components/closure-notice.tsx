import { berlinNow, closureNotice } from "@/lib/closure";

/** Hinweisleiste über dem Seitenkopf. Erscheint nur, wenn für heute ein Text hinterlegt ist. */
export function ClosureNotice() {
  const text = closureNotice(berlinNow());
  if (!text) return null;
  return (
    <aside aria-label="Geänderte Öffnungszeiten" className="bg-neutral-900 text-warm-50">
      <p className="c-wrap py-3 text-[15px] leading-snug">{text}</p>
    </aside>
  );
}

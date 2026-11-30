"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

interface Props {
  hint?: string;
}

/** Feste Bestell-Leiste am Handy. Erscheint erst, wenn der Knopf im Kopf der Seite weggescrollt ist. */
export function MobileOrderBar({ hint = "Mittagsgericht mit Salat ab 6,90 €" }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-warm-50 border-t border-neutral-200 transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="c-wrap py-3 flex items-center gap-4">
        <p className="flex-1 min-w-0 text-sm leading-snug text-neutral-700">{hint}</p>
        <Link href="/bestellen" tabIndex={visible ? 0 : -1} className="c-btn shrink-0">
          Bestellen
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

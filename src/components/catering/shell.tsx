"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { CATERING_NAV, PHONE_DISPLAY, PHONE_TEL } from "@/lib/catering";

/** Rahmen aller Catering-Seiten: Kopf mit eigenem Menü, Fuß und Handy-Leiste. */
export function CateringShell({ inquiryHref = "#anfrage", children }: { inquiryHref?: string; children: ReactNode }) {
  const pathname = usePathname();
  const [barVisible, setBarVisible] = useState(false);

  // Die Leiste kommt erst, wenn der Knopf im Kopfbereich weg ist, und macht beim Formular Platz.
  useEffect(() => {
    const update = () => {
      const form = document.getElementById("anfrage")?.getBoundingClientRect();
      const atForm = !!form && form.top < window.innerHeight && form.bottom > 0;
      setBarVisible(window.scrollY > 500 && !atForm);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const links = CATERING_NAV.map(({ label, href }) => {
    const on = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        aria-current={on ? "page" : undefined}
        className={`shrink-0 whitespace-nowrap py-3 text-[15px] hover:text-neutral-900 ${on ? "text-neutral-900" : "text-neutral-700"}`}
      >
        <span className={`c-link ${on ? "c-link--on" : ""}`}>{label}</span>
      </Link>
    );
  });

  return (
    <div className="bg-warm-50 text-neutral-900">
      <header className="sticky top-0 z-50 bg-warm-50 border-b border-neutral-200">
        <a
          href="#inhalt"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:bg-neutral-900 focus:text-white focus:px-4 focus:py-2 focus:rounded-full"
        >
          Zum Inhalt springen
        </a>
        <div className="c-wrap flex items-center justify-between gap-3 sm:gap-6 h-16 md:h-[72px]">
          <Link href="/" className="flex items-center gap-3 shrink-0" aria-label="Culinarium, zur Startseite">
            <Image
              src="/images/logo-emblem.png"
              alt=""
              width={44}
              height={44}
              className="w-10 h-10 md:w-11 md:h-11 object-contain"
            />
            <span className="flex flex-col leading-none">
              <span className="font-heading text-[22px] md:text-2xl font-medium text-neutral-900 tracking-tight">
                Culinarium
              </span>
              <span className="text-[11px] text-neutral-500 mt-1">Catering</span>
            </span>
          </Link>
          <nav className="hidden lg:flex items-center gap-7" aria-label="Catering">
            {links}
          </nav>
          <div className="flex items-center gap-6">
            <a href={`tel:${PHONE_TEL}`} className="hidden sm:block lg:hidden xl:block py-3 text-[15px] text-neutral-900">
              <span className="c-link">{PHONE_DISPLAY}</span>
            </a>
            <a href={inquiryHref} className="c-btn">
              Anfragen
            </a>
          </div>
        </div>
      </header>
      <nav className="lg:hidden border-b border-neutral-200 c-band" aria-label="Catering">
        <div className="flex gap-6 px-6 w-max">{links}</div>
      </nav>

      <main id="inhalt">{children}</main>

      <Footer />
      <div className="lg:hidden h-20 bg-neutral-900" aria-hidden />
      <div
        inert={!barVisible}
        className={`lg:hidden fixed bottom-0 inset-x-0 z-40 bg-warm-50 border-t border-neutral-200 pb-[env(safe-area-inset-bottom)] transition-transform duration-300 motion-reduce:transition-none ${
          barVisible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="c-wrap py-3 grid grid-cols-2 gap-3">
          <a href={`tel:${PHONE_TEL}`} className="c-btn c-btn--ghost">
            Anrufen
          </a>
          <a href={inquiryHref} className="c-btn">
            Anfragen
          </a>
        </div>
      </div>
    </div>
  );
}

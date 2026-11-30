"use client";

import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, User, LogOut } from "lucide-react";
import { NAV_ITEMS, CUSTOMER_LOGIN_ENABLED } from "@/lib/constants";

export function Header() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Nach dem Login zur Ausgangsseite zurück (z. B. Kasse), nicht zur Startseite
  const loginHref =
    pathname && !pathname.startsWith("/login") && !pathname.startsWith("/registrierung")
      ? `/login?callbackUrl=${encodeURIComponent(pathname)}`
      : "/login";

  // Menü schließt beim Seitenwechsel; offen bleibt die Seite dahinter stehen.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isActive = (href: string) => pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 bg-warm-50 border-b border-neutral-200">
      <a
        href="#inhalt"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:bg-neutral-900 focus:text-white focus:px-4 focus:py-2 focus:rounded-full"
      >
        Zum Inhalt springen
      </a>
      <div className="c-wrap flex items-center justify-between h-16 md:h-[72px]">
        <Link href="/" className="flex items-center gap-3 shrink-0" aria-label="Culinarium am Biesenhorst, Startseite">
          <Image
            src="/images/logo-emblem.png"
            alt=""
            width={44}
            height={44}
            priority
            className="w-10 h-10 md:w-11 md:h-11 object-contain"
          />
          <span className="flex flex-col leading-none">
            <span className="font-heading text-[22px] md:text-2xl font-medium text-neutral-900 tracking-tight">
              Culinarium
            </span>
            <span className="text-[11px] text-neutral-500 mt-1">am Biesenhorst</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-8" aria-label="Hauptmenü">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className="text-[15px] text-neutral-700 hover:text-neutral-900 py-3"
            >
              <span className={`c-link ${isActive(item.href) ? "c-link--on text-neutral-900" : ""}`}>
                {item.label}
              </span>
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          {session?.user ? (
            <>
              {session.user.role === "ADMIN" && (
                <Link href="/admin" className="px-3 py-3 text-[15px] text-neutral-700 hover:text-neutral-900">
                  <span className="c-link">Admin</span>
                </Link>
              )}
              <Link
                href="/konto"
                aria-label="Mein Konto"
                className="p-3 text-neutral-600 hover:text-neutral-900 rounded-full transition-colors"
              >
                <User className="h-5 w-5" />
              </Link>
              <button
                onClick={() => signOut()}
                aria-label="Abmelden"
                className="p-3 text-neutral-600 hover:text-primary rounded-full transition-colors"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </>
          ) : !CUSTOMER_LOGIN_ENABLED ? null : (
            <Link href={loginHref} className="px-3 py-3 text-[15px] text-neutral-700 hover:text-neutral-900">
              <span className="c-link">Anmelden</span>
            </Link>
          )}
          <Link href="/bestellen" className="c-btn ml-2">
            Essen bestellen
          </Link>
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-controls="mobilmenue"
          aria-label={mobileOpen ? "Menü schließen" : "Menü öffnen"}
          className="lg:hidden -mr-2 p-3 text-neutral-900"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobilmenue"
          className="lg:hidden fixed inset-x-0 top-16 md:top-[72px] bottom-0 bg-warm-50 overflow-y-auto border-t border-neutral-200"
        >
          <nav className="c-wrap py-6 flex flex-col" aria-label="Hauptmenü">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="font-heading text-[28px] leading-tight text-neutral-900 py-3 border-b border-neutral-200"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/bestellen" className="c-btn w-full mt-8">
              Essen bestellen
            </Link>
            {session?.user ? (
              <div className="mt-6 flex flex-col gap-1 text-neutral-700">
                <p className="text-sm text-neutral-500 py-2">
                  Angemeldet als {session.user.name || session.user.email}
                </p>
                <Link href="/konto" className="py-3">
                  Mein Konto
                </Link>
                {session.user.role === "ADMIN" && (
                  <Link href="/admin" className="py-3">
                    Admin-Bereich
                  </Link>
                )}
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    signOut({ callbackUrl: "/" });
                  }}
                  className="py-3 text-left text-primary"
                >
                  Abmelden
                </button>
              </div>
            ) : !CUSTOMER_LOGIN_ENABLED ? null : (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Link href={loginHref} className="c-btn c-btn--ghost">
                  Anmelden
                </Link>
                <Link href="/registrierung" className="c-btn c-btn--ghost">
                  Registrieren
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

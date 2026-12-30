"use client";

import { useEffect } from "react";
import { kindFromHref, sourceFromSearch, type ContactKind, type ContactSource } from "@/lib/contact-count";

// Lebt nur, solange die Seite offen ist. Es wird nichts auf dem Gerät gespeichert.
let source: ContactSource | null = null;
const counted = new Set<ContactKind>();

/** Zählt jede Kontaktart höchstens einmal je Besuch. Fehler bleiben ohne Folgen für den Besucher. */
export function countContact(kind: ContactKind) {
  const path = window.location.pathname;
  if (counted.has(kind) || path.startsWith("/admin")) return;
  counted.add(kind);
  const body = JSON.stringify({ kind, source: source ?? sourceFromSearch(window.location.search), path });
  try {
    // keepalive: Die Meldung kommt auch an, wenn sich gleich die Telefon-App öffnet.
    void fetch("/api/contact-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ohne Zählung weiter */
  }
}

/** Hört auf Klicks auf Telefon- und WhatsApp-Links, egal auf welcher Seite sie stehen. */
export function ContactCounter() {
  useEffect(() => {
    source ??= sourceFromSearch(window.location.search);
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
      const kind = kindFromHref(link?.getAttribute("href") ?? "");
      if (kind) countContact(kind);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}

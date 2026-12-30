export const APP_NAME = "Culinarium am Biesenhorst";
export const APP_DESCRIPTION = "Frisch, regional und mit Liebe zubereitet. Bestellen Sie Ihr Mittagessen bequem online.";

/**
 * Kunden-Login und Registrierung sichtbar? Seit 23.11.2026 AUS, bis der
 * Datenschutz geklärt ist. Bestellen geht weiter als Gast. Der Admin meldet
 * sich direkt über /login an (Seite bleibt erreichbar, ist aber nirgends verlinkt).
 * Wieder einschalten: auf true setzen und deployen.
 */
export const CUSTOMER_LOGIN_ENABLED = false;

/**
 * Einwilligungstext am Newsletter-Formular. Wird bei jeder Anmeldung als Nachweis
 * mitgespeichert, deshalb nur hier ändern.
 */
export const NEWSLETTER_CONSENT_TEXT =
  "Mit „Anmelden“ willigen Sie ein, dass wir Ihnen einmal pro Woche unser Wochenmenü per E-Mail schicken. Sie können die Einwilligung jederzeit widerrufen, zum Beispiel über „Newsletter abbestellen“ in jeder E-Mail.";

export const ORDER_STATUS = {
  PENDING: "Ausstehend",
  CONFIRMED: "Bestätigt",
  PREPARING: "In Zubereitung",
  READY: "Abholbereit",
  DELIVERED: "Geliefert",
  CANCELLED: "Storniert",
} as const;

export const ORDER_STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  CONFIRMED: "bg-blue-100 text-blue-800",
  PREPARING: "bg-orange-100 text-orange-800",
  READY: "bg-green-100 text-green-800",
  DELIVERED: "bg-gray-100 text-gray-800",
  CANCELLED: "bg-red-100 text-red-800",
};

export const SOCIAL_LINKS = {
  instagram: "https://www.instagram.com/culinariumambiesenhorst",
  facebook: "https://www.facebook.com/Culinariumambiesenhorst",
};

/**
 * Direkter Link auf das eigene Google-Profil. Keine Namenssuche verwenden:
 * Bei Google gibt es einen leeren Doppeleintrag mit gleichem Namen, den die Suche bevorzugt.
 */
export const MAPS_URL = "https://www.google.com/maps?cid=15165234035043832159";

export const NAV_ITEMS = [
  // Startseite = Logo, Bestellen = Knopf rechts: beide stehen nicht noch einmal als Wort im Menü.
  { label: "Wochenplan", href: "/wochenplan" },
  { label: "Tagesangebot", href: "/tagesangebot" },
  { label: "Speisekarte", href: "/speisekarte" },
  { label: "Catering", href: "/baustellen-catering" },
  { label: "Über uns", href: "/ueber-uns" },
  { label: "Kontakt", href: "/kontakt" },
] as const;

import type { Metadata } from "next";
import { inter, playfair } from "@/styles/fonts";
import { AuthProvider } from "@/providers/session-provider";
import { CartProvider } from "@/components/features/cart/cart-provider";
import CookieConsent from "@/components/cookie-consent";
import { ContactCounter } from "@/components/contact-counter";
import { APP_NAME } from "@/lib/constants";
import { SITE_URL, SITE_TITLE, SITE_DESCRIPTION, RESTAURANT_JSON_LD, jsonLdString } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${APP_NAME}`,
  },
  description: SITE_DESCRIPTION,
  // Jede Seite nennt sich selbst als Originaladresse (ohne www, ohne ?week=…),
  // damit Google keine doppelten Fassungen derselben Seite führt.
  alternates: { canonical: "./" },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    locale: "de_DE",
    siteName: APP_NAME,
    url: "./",
    images: [
      {
        url: "/images/menu/hero-bright.png",
        width: 1376,
        height: 768,
        alt: "Gedeckter Holztisch mit Schnitzel, Tomatensuppe, Curry, Salat und Brot",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(RESTAURANT_JSON_LD) }}
        />
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
        <CookieConsent />
        <ContactCounter />
      </body>
    </html>
  );
}

import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/** robots.txt: öffentliche Seiten frei, Verwaltung, Konto und Bestellstrecke gesperrt. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin/",
        "/api/",
        "/konto/",
        "/login",
        "/registrierung",
        "/passwort-vergessen",
        "/passwort-zuruecksetzen",
        "/warenkorb",
        "/kasse",
        "/bestaetigung/",
        "/wartung",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

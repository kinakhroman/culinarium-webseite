import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/** sitemap.xml: alle Seiten, die Google finden soll. Neue öffentliche Seite = hier eintragen. */
const PAGES: { path: string; changeFrequency: "daily" | "weekly" | "monthly" | "yearly"; priority: number }[] = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/wochenplan", changeFrequency: "weekly", priority: 0.9 },
  { path: "/tagesangebot", changeFrequency: "daily", priority: 0.9 },
  { path: "/speisekarte", changeFrequency: "weekly", priority: 0.8 },
  { path: "/bestellen", changeFrequency: "daily", priority: 0.8 },
  { path: "/baustellen-catering", changeFrequency: "monthly", priority: 0.8 },
  { path: "/baustellen-catering/speisekarte", changeFrequency: "monthly", priority: 0.6 },
  { path: "/ueber-uns", changeFrequency: "monthly", priority: 0.5 },
  { path: "/bewertungen", changeFrequency: "weekly", priority: 0.5 },
  { path: "/kontakt", changeFrequency: "yearly", priority: 0.5 },
  { path: "/impressum", changeFrequency: "yearly", priority: 0.1 },
  { path: "/datenschutz", changeFrequency: "yearly", priority: 0.1 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PAGES.map((p) => ({
    url: `${SITE_URL}${p.path}`,
    lastModified,
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));
}

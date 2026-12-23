import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { db } from "@/lib/db";

// Zur Laufzeit erzeugen: beim Build ist die Datenbank nicht erreichbar.
export const dynamic = "force-dynamic";

/** sitemap.xml: alle Seiten, die Google finden soll. Neue öffentliche Seite = hier eintragen. */
const PAGES: { path: string; changeFrequency: "daily" | "weekly" | "monthly" | "yearly"; priority: number }[] = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/wochenplan", changeFrequency: "weekly", priority: 0.9 },
  { path: "/tagesangebot", changeFrequency: "daily", priority: 0.9 },
  { path: "/speisekarte", changeFrequency: "weekly", priority: 0.8 },
  { path: "/bestellen", changeFrequency: "daily", priority: 0.8 },
  { path: "/baustellen-catering", changeFrequency: "monthly", priority: 0.8 },
  { path: "/baustellen-catering/imbisswagen", changeFrequency: "monthly", priority: 0.7 },
  { path: "/baustellen-catering/ratgeber", changeFrequency: "monthly", priority: 0.6 },
  { path: "/baustellen-catering/speisekarte", changeFrequency: "monthly", priority: 0.6 },
  { path: "/mittagessen-fuer-firmen", changeFrequency: "monthly", priority: 0.8 },
  { path: "/ueber-uns", changeFrequency: "monthly", priority: 0.5 },
  { path: "/bewertungen", changeFrequency: "weekly", priority: 0.5 },
  { path: "/kontakt", changeFrequency: "yearly", priority: 0.5 },
  { path: "/impressum", changeFrequency: "yearly", priority: 0.1 },
  { path: "/datenschutz", changeFrequency: "yearly", priority: 0.1 },
];

/** Gerichte der festen Speisekarte, jedes mit eigener Seite unter /speisekarte/{slug}. */
async function getDishes() {
  try {
    return await db.menuItem.findMany({
      where: { isAvailable: true, category: { isActive: true, slug: { not: "wochenmenue" } } },
      select: { slug: true, updatedAt: true },
      orderBy: { slug: "asc" },
    });
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const dishes = await getDishes();
  return [
    ...PAGES.map((p) => ({
      url: `${SITE_URL}${p.path}`,
      lastModified,
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })),
    ...dishes.map((d) => ({
      url: `${SITE_URL}/speisekarte/${d.slug}`,
      lastModified: d.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

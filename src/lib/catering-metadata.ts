import type { Metadata } from "next";
import { APP_NAME } from "@/lib/constants";

/** Titel, Beschreibung und Vorschaubild einer Catering-Seite (auch für geteilte Links). */
export function cateringMetadata(input: { title: string; description: string; image: string; imageAlt: string }): Metadata {
  return {
    title: { absolute: input.title },
    description: input.description,
    openGraph: {
      title: input.title,
      description: input.description,
      type: "website",
      locale: "de_DE",
      siteName: APP_NAME,
      url: "./",
      images: [{ url: input.image, alt: input.imageAlt }],
    },
  };
}

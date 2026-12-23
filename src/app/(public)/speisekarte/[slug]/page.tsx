import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { menuImage } from "@/lib/menu-db";
import { formatCurrency } from "@/lib/utils";
import { SITE_URL, jsonLdString } from "@/lib/seo";
import { AddToCartButton } from "@/components/features/add-to-cart-button";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

/**
 * Eigene Seite je Gericht der festen Speisekarte.
 * Wochenmenü-Gerichte bekommen keine Seite: sie wechseln wöchentlich und haben keine eigene Beschreibung.
 */
async function getDish(slug: string) {
  try {
    const item = await db.menuItem.findUnique({
      where: { slug },
      include: { category: true },
    });
    if (!item || !item.isAvailable || !item.category.isActive || item.category.slug === "wochenmenue") {
      return null;
    }
    return item;
  } catch {
    return null;
  }
}

async function getSiblings(categoryId: string, excludeId: string) {
  try {
    return await db.menuItem.findMany({
      where: { categoryId, isAvailable: true, id: { not: excludeId } },
      orderBy: { sortOrder: "asc" },
      take: 3,
    });
  } catch {
    return [];
  }
}

function dietLabels(item: { isVegan: boolean; isVegetarian: boolean; isGlutenFree: boolean }): string[] {
  const labels: string[] = [];
  if (item.isVegan) labels.push("Vegan");
  else if (item.isVegetarian) labels.push("Vegetarisch");
  if (item.isGlutenFree) labels.push("Glutenfrei");
  return labels;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getDish(slug);
  if (!item) return { title: "Gericht nicht gefunden" };

  const img = item.imageUrl || menuImage(item.slug);
  const description = `${item.description}. ${formatCurrency(item.price)} im Culinarium am Biesenhorst in Berlin-Karlshorst, zum Abholen oder Liefern.`;
  return {
    title: `${item.name} in Berlin-Karlshorst`,
    description,
    openGraph: {
      title: `${item.name} | Culinarium am Biesenhorst`,
      description,
      url: "./",
      ...(img ? { images: [{ url: img }] } : {}),
    },
  };
}

export default async function GerichtPage({ params }: Props) {
  const { slug } = await params;
  const item = await getDish(slug);
  if (!item) notFound();

  const img = item.imageUrl || menuImage(item.slug);
  const siblings = await getSiblings(item.categoryId, item.id);
  const labels = dietLabels(item);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MenuItem",
    name: item.name,
    description: item.description,
    url: `${SITE_URL}/speisekarte/${item.slug}`,
    ...(img ? { image: `${SITE_URL}${img}` } : {}),
    ...(labels.length > 0
      ? {
          suitableForDiet: [
            ...(item.isVegan ? ["https://schema.org/VeganDiet"] : []),
            ...(item.isVegetarian && !item.isVegan ? ["https://schema.org/VegetarianDiet"] : []),
            ...(item.isGlutenFree ? ["https://schema.org/GlutenFreeDiet"] : []),
          ],
        }
      : {}),
    offers: {
      "@type": "Offer",
      price: item.price.toFixed(2),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div className="c-wrap py-10 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />

      <Link href="/speisekarte" className="inline-flex items-center gap-2 text-base text-neutral-700 py-2 mb-6 md:mb-10">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        <span className="c-link">Speisekarte, {item.category.name}</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8">
        {img && (
          <div className="lg:col-span-7">
            <div className="c-photo aspect-[4/3]">
              <Image
                src={img}
                alt={item.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
          </div>
        )}

        <div className={img ? "lg:col-span-5 lg:pl-6" : "lg:col-span-8"}>
          <h1 className="font-heading text-[34px] leading-[1.08] md:text-[48px] md:leading-[1.05] text-neutral-900">
            {item.name}
          </h1>
          <p className="mt-4 text-2xl text-neutral-900">{formatCurrency(item.price)}</p>

          <p className="mt-6 text-lg md:text-xl leading-relaxed text-neutral-700">{item.description}</p>

          <dl className="mt-8 border-t border-neutral-300 text-base">
            {labels.length > 0 && (
              <div className="flex justify-between gap-6 py-3 border-b border-neutral-300">
                <dt className="text-neutral-600">Ernährung</dt>
                <dd className="text-neutral-900 text-right">{labels.join(", ")}</dd>
              </div>
            )}
            <div className="flex justify-between gap-6 py-3 border-b border-neutral-300">
              <dt className="text-neutral-600">Allergene</dt>
              <dd className="text-neutral-900 text-right">{item.allergens || "Bitte an der Theke erfragen"}</dd>
            </div>
            <div className="flex justify-between gap-6 py-3 border-b border-neutral-300">
              <dt className="text-neutral-600">Geöffnet</dt>
              <dd className="text-neutral-900 text-right">Montag bis Freitag, 6 bis 14 Uhr</dd>
            </div>
            <div className="flex justify-between gap-6 py-3 border-b border-neutral-300">
              <dt className="text-neutral-600">So bekommen Sie es</dt>
              <dd className="text-neutral-900 text-right">Vor Ort, Abholung oder Lieferung</dd>
            </div>
          </dl>

          <div className="mt-8">
            <AddToCartButton
              menuItemId={item.id}
              name={item.name}
              price={item.price}
              imageUrl={img || undefined}
            />
          </div>
        </div>
      </div>

      {siblings.length > 0 && (
        <section className="mt-16 md:mt-24">
          <h2 className="font-heading text-[26px] md:text-[32px] leading-tight text-neutral-900 mb-8">
            Mehr aus {item.category.name}
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-10">
            {siblings.map((s) => {
              const sImg = s.imageUrl || menuImage(s.slug);
              return (
                <li key={s.id}>
                  <Link href={`/speisekarte/${s.slug}`} className="c-card">
                    {sImg && (
                      <div className="c-photo aspect-[4/3] mb-4">
                        <Image
                          src={sImg}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="font-heading text-xl text-neutral-900">{s.name}</span>
                      <span className="text-base text-neutral-700 whitespace-nowrap">{formatCurrency(s.price)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

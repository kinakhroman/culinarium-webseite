import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { menuImage } from "@/lib/menu-db";
import { formatCurrency } from "@/lib/utils";
import { Leaf, UtensilsCrossed, WheatOff } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Speisekarte der Kantine in Berlin-Karlshorst",
  description:
    "Alle Gerichte mit Preisen: Frühstück, Hauptgerichte, Salate, Desserts und Getränke im Culinarium am Biesenhorst. Täglich frisch gekocht, auch zum Mitnehmen.",
};

async function getMenuData() {
  try {
    return await db.category.findMany({
      // Wochenmenue-Kategorie nicht auf der festen Speisekarte zeigen (lebt auf /wochenplan)
      where: { isActive: true, slug: { not: "wochenmenue" } },
      orderBy: { sortOrder: "asc" },
      include: {
        menuItems: {
          where: { isAvailable: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    });
  } catch { return []; }
}

export default async function SpeisekartePage() {
  const categories = await getMenuData();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <span className="block text-base text-neutral-600">
          Unsere Küche
        </span>
        <h1 className="font-heading text-4xl md:text-5xl font-bold text-neutral-800 mt-2 mb-4">
          Speisekarte
        </h1>
        <p className="text-neutral-500 max-w-xl mx-auto">
          Alle Gerichte werden täglich frisch mit regionalen Zutaten zubereitet.
        </p>
      </div>

      <div className="space-y-12">
        {categories.map((category) => (
          <div key={category.id}>
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-neutral-800 mb-6 pb-3 border-b-2 border-secondary/30">
              {category.name}
            </h2>
            {category.description && (
              <p className="text-neutral-500 mb-6">{category.description}</p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {category.menuItems.map((item) => {
                const img = item.imageUrl || menuImage(item.slug);
                return (
                <Link
                  key={item.id}
                  href={`/speisekarte/${item.slug}`}
                  className="flex gap-4 p-4 rounded-xl bg-warm-50 hover:bg-warm-100 transition-colors border border-neutral-100"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-secondary/20 to-warm-200 rounded-xl overflow-hidden flex items-center justify-center shrink-0 relative">
                    {img ? (
                      <Image
                        src={img}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    ) : (
                      <UtensilsCrossed className="h-8 w-8 text-primary/20" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-heading text-lg font-semibold text-neutral-800">
                          {item.name}
                        </h3>
                        <div className="flex gap-1.5 mt-0.5">
                          {item.isVegetarian && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 bg-green-100 px-1.5 py-0.5 rounded">
                              <Leaf className="h-3 w-3" /> Vegetarisch
                            </span>
                          )}
                          {item.isVegan && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-800 bg-green-200 px-1.5 py-0.5 rounded">
                              <Leaf className="h-3 w-3" /> Vegan
                            </span>
                          )}
                          {item.isGlutenFree && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded">
                              <WheatOff className="h-3 w-3" /> Glutenfrei
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-lg font-bold text-primary whitespace-nowrap">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-500 mt-1 line-clamp-2">
                      {item.description}
                    </p>
                    {item.allergens && (
                      <p className="text-xs text-neutral-400 mt-1">
                        Allergene: {item.allergens}
                      </p>
                    )}
                  </div>
                </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

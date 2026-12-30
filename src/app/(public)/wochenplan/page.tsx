import Image from "next/image";
import Link from "next/link";
import { getWeekPlanRows, listSavedWeeks } from "@/lib/menu-db";
import { formatCurrency, formatWeekRange, DAYS_DE } from "@/lib/utils";
import { UtensilsCrossed, ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { NewsletterForm } from "@/components/features/newsletter-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wochenplan: Mittagstisch dieser Woche",
  description:
    "Der Speiseplan der Woche im Culinarium am Biesenhorst, Berlin-Karlshorst: jeden Werktag ein frisch gekochtes Mittagsgericht mit Preis. Auch als PDF.",
};

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

async function getWeeklyPlan(weekStart: Date) {
  try {
    return await getWeekPlanRows(weekStart);
  } catch {
    return [];
  }
}

export default async function WochenplanPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const sp = await searchParams;

  const currentWeekStart = getWeekStart();
  const currentISO = isoDate(currentWeekStart);

  // Angezeigte Woche aus ?week= (validiert), sonst aktuelle Woche
  let weekStart: Date;
  if (sp.week && /^\d{4}-\d{2}-\d{2}$/.test(sp.week)) {
    weekStart = new Date(`${sp.week}T00:00:00`);
    weekStart.setHours(0, 0, 0, 0);
  } else {
    weekStart = currentWeekStart;
  }
  const displayedISO = isoDate(weekStart);

  const [planItems, savedWeeksRaw] = await Promise.all([
    getWeeklyPlan(weekStart),
    listSavedWeeks().catch(() => []),
  ]);

  // Gepflegte Wochen (YYYY-MM-DD) – fürs Blättern nur zwischen Wochen mit Menü
  const savedWeeks = savedWeeksRaw.map((w) => w.weekStart);
  const prevWeekISO = savedWeeks.filter((w) => w < displayedISO).sort().reverse()[0] || null;
  const nextWeekISO = savedWeeks.filter((w) => w > displayedISO).sort()[0] || null;

  const isCurrentWeek = displayedISO === currentISO;
  const label = isCurrentWeek
    ? "Diese Woche"
    : displayedISO > currentISO
    ? "Kommende Woche"
    : "Vergangene Woche";
  const todayIdx = isCurrentWeek ? (new Date().getDay() + 6) % 7 : -1; // Mo=0 … So=6

  const planByDay = DAYS_DE.reduce(
    (acc, _day, index) => {
      acc[index] = planItems.filter((item) => item.dayOfWeek === index);
      return acc;
    },
    {} as Record<number, typeof planItems>
  );

  function dayDate(i: number) {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
  }

  const arrowBase =
    "flex items-center justify-center w-11 h-11 rounded-full border transition-colors shrink-0";

  return (
    <div className="c-wrap py-12 md:py-16">
      {/* Kopf: Überschrift links, Wochen-Navigation rechts */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14">
        <div>
          <p className="text-base text-neutral-600 mb-2">{label}</p>
          <h1 className="font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900">
            Wochenplan {formatWeekRange(weekStart)}
          </h1>
        </div>
        <nav className="flex items-center gap-3" aria-label="Woche wechseln">
          {prevWeekISO ? (
            <Link
              href={`/wochenplan?week=${prevWeekISO}`}
              aria-label="Vorherige Woche"
              className={`${arrowBase} border-neutral-300 text-neutral-900 hover:bg-neutral-900 hover:border-neutral-900 hover:text-white`}
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
          ) : (
            <span className={`${arrowBase} border-neutral-200 text-neutral-300`} aria-hidden>
              <ChevronLeft className="h-5 w-5" />
            </span>
          )}
          {nextWeekISO ? (
            <Link
              href={`/wochenplan?week=${nextWeekISO}`}
              aria-label="Nächste Woche"
              className={`${arrowBase} border-neutral-300 text-neutral-900 hover:bg-neutral-900 hover:border-neutral-900 hover:text-white`}
            >
              <ChevronRight className="h-5 w-5" />
            </Link>
          ) : (
            <span className={`${arrowBase} border-neutral-200 text-neutral-300`} aria-hidden>
              <ChevronRight className="h-5 w-5" />
            </span>
          )}
        </nav>
      </div>

      {planItems.length > 0 ? (
        <div className="border-t border-neutral-300">
          {DAYS_DE.slice(0, 5).map((dayName, dayIndex) => {
            const items = planByDay[dayIndex] || [];
            const isToday = dayIndex === todayIdx;
            return (
              <section
                key={dayIndex}
                className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-4 py-8 md:py-10 border-b border-neutral-300"
              >
                <div className="md:col-span-3">
                  <h2
                    className={`font-heading text-2xl md:text-[28px] leading-tight ${
                      isToday ? "text-primary" : "text-neutral-900"
                    }`}
                  >
                    {isToday ? "Heute" : dayName}
                  </h2>
                  <p className="text-base text-neutral-600 mt-1">
                    {isToday ? `${dayName}, ${dayDate(dayIndex)}` : dayDate(dayIndex)}
                  </p>
                </div>

                <div className="md:col-span-9 space-y-6">
                  {items.length > 0 ? (
                    items.map((item, idx) => (
                      <Link
                        key={idx}
                        href="/bestellen?kategorie=wochenmenue"
                        className="c-card grid! grid-cols-[7.5rem_1fr] sm:grid-cols-[15rem_1fr] gap-x-4 sm:gap-x-6 items-center"
                      >
                        <div className="c-photo aspect-[4/3] flex items-center justify-center">
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              unoptimized
                              sizes="(max-width: 640px) 120px, 240px"
                              className="object-cover"
                            />
                          ) : (
                            <UtensilsCrossed className="h-8 w-8 text-neutral-300" aria-hidden />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-sans text-lg md:text-[22px] font-medium leading-snug tracking-normal text-neutral-900">
                            {item.name}
                          </h3>
                          {item.note && <p className="text-base text-neutral-600 mt-1">{item.note}</p>}
                          <p className="text-lg tabular-nums text-neutral-900 mt-2">{formatCurrency(item.price)}</p>
                          {item.allergens && (
                            <p className="text-sm text-neutral-600 mt-1">Allergene: {item.allergens}</p>
                          )}
                        </div>
                      </Link>
                    ))
                  ) : (
                    <p className="text-base text-neutral-600">Ruhetag</p>
                  )}
                </div>
              </section>
            );
          })}
          <p className="pt-8 text-base text-neutral-600 max-w-2xl">
            Steht bei einem Gericht keine Allergen-Angabe, fragen Sie bitte an der Theke nach.
          </p>
          <div className="pt-8">
            <Link href="/bestellen?kategorie=wochenmenue" className="c-btn">
              Aus dem Wochenmenü bestellen
            </Link>
          </div>
        </div>
      ) : (
        <div className="border-t border-neutral-300 pt-10 max-w-xl">
          <h2 className="font-heading text-2xl text-neutral-900 mb-2">Kein Wochenplan verfügbar</h2>
          <p className="text-base text-neutral-600">Für diese Woche wurde noch kein Menü veröffentlicht.</p>
        </div>
      )}

      <section className="mt-16 md:mt-20 border-t border-neutral-300 pt-10 grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-6">
        <div className="md:col-span-5">
          <h2 className="font-heading text-2xl md:text-[28px] leading-tight text-neutral-900">
            Das Wochenmenü per E-Mail
          </h2>
          <p className="mt-3 text-base leading-relaxed text-neutral-700">
            In der Regel am Freitag schicken wir Ihnen, was wir in der nächsten Woche kochen.
          </p>
        </div>
        <div className="md:col-span-7">
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}

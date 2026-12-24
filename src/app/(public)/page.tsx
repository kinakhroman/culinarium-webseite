import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Star } from "lucide-react";
import { db } from "@/lib/db";
import { getWeekPlanRows, menuImage, type WeekPlanRow } from "@/lib/menu-db";
import { formatCurrency, formatWeekRange, getWeekStart, toISODateLocal, DAYS_DE } from "@/lib/utils";
import { getInstagramPosts } from "@/lib/instagram";
import { InstagramFeed } from "@/components/instagram-feed";
import { InView } from "@/components/in-view";

export const dynamic = "force-dynamic";

const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Culinarium+am+Biesenhorst%2C+Am+alten+Flugplatz+100%2C+10318+Berlin";

/** Jetzt in Berliner Zeit – der Server läuft nicht zwingend in dieser Zeitzone. */
function berlinNow(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
}

/** Reihenfolge der Kategorien auf der Startseite: Hauptgerichte zuerst, Getränke zuletzt. */
const CATEGORY_ORDER = ["hauptgerichte", "vorspeisen", "salate", "desserts", "beilagen", "getraenke"];

/**
 * Gerichte der festen Speisekarte mit Foto: die ersten vier fürs Raster, der Rest läuft im Fotoband.
 * Alte Wochenmenü-Gerichte gehören nicht hierher, sie stehen im Wochenplan.
 */
async function getMenuItemsWithPhoto(skipIds: Set<string>) {
  try {
    const items = await db.menuItem.findMany({
      where: { isAvailable: true, category: { isActive: true, slug: { not: "wochenmenue" } } },
      include: { category: { select: { slug: true } } },
      orderBy: { sortOrder: "asc" },
    });
    const rank = (slug: string) => {
      const i = CATEGORY_ORDER.indexOf(slug);
      return i === -1 ? CATEGORY_ORDER.length : i;
    };
    items.sort((a, b) => rank(a.category.slug) - rank(b.category.slug) || a.sortOrder - b.sortOrder);
    // Nur Gerichte mit Foto zeigen, damit keine Kachel leer bleibt.
    return items
      .map((item) => ({
        ...item,
        image: item.imageUrl || menuImage(item.slug),
        href: `/speisekarte/${item.slug}`,
      }))
      .filter((item) => !!item.image && !skipIds.has(item.id));
  } catch {
    return [];
  }
}

async function getReviews() {
  try {
    return await db.review.findMany({
      where: { isVisible: true },
      include: { user: { select: { name: true } } },
      take: 3,
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

async function getReviewStats() {
  try {
    const agg = await db.review.aggregate({
      where: { isVisible: true },
      _avg: { rating: true },
      _count: { _all: true },
    });
    return { count: agg._count._all ?? 0, avg: agg._avg.rating ?? 0 };
  } catch {
    return { count: 0, avg: 0 };
  }
}

/**
 * Wochenmenü für die Startseite: Mo–Fr die laufende Woche, am Wochenende (oder
 * wenn die laufende Woche leer ist) die kommende – so steht nie ein alter Plan vorn.
 */
async function getWeekForHome(now: Date) {
  const current = getWeekStart(now);
  const next = new Date(current);
  next.setDate(next.getDate() + 7);
  const weekend = now.getDay() === 0 || now.getDay() === 6;
  const order = weekend ? [next, current] : [current, next];
  for (const weekStart of order) {
    try {
      const rows = await getWeekPlanRows(weekStart);
      if (rows.length > 0) {
        const isCurrent = weekStart.getTime() === current.getTime();
        return { rows, weekStart, isCurrent };
      }
    } catch {
      /* Datenbank nicht erreichbar: Abschnitt entfällt, Seite bleibt stehen */
    }
  }
  return null;
}

function groupByDay(rows: WeekPlanRow[]) {
  const map = new Map<number, WeekPlanRow[]>();
  for (const r of rows) {
    const list = map.get(r.dayOfWeek) ?? [];
    list.push(r);
    map.set(r.dayOfWeek, list);
  }
  return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([day, items]) => ({ day, items }));
}

function openStatus(now: Date) {
  const day = now.getDay();
  const minutes = now.getHours() * 60 + now.getMinutes();
  const weekday = day >= 1 && day <= 5;
  if (weekday && minutes >= 360 && minutes < 840) return { open: true, text: "Heute bis 14 Uhr geöffnet" };
  if (weekday && minutes < 360) return { open: false, text: "Öffnet heute um 6 Uhr" };
  if (day >= 1 && day <= 4) return { open: false, text: "Öffnet morgen um 6 Uhr" };
  return { open: false, text: "Öffnet Montag um 6 Uhr" };
}

const WAYS = [
  {
    title: "Abholen in der Kantine",
    text: "Online bestellen, Uhrzeit wählen und das Essen fertig verpackt an der Theke mitnehmen.",
    href: "/bestellen",
    cta: "Zur Abholung bestellen",
    image: "/images/menu/schnitzel-mit-ofenkartoffeln.png",
    alt: "Schnitzel mit Ofenkartoffeln, fertig zum Mitnehmen",
  },
  {
    title: "Liefern lassen",
    text: "Für Büros und Teams in der Umgebung liefern wir ab 50 € Bestellwert zur gewünschten Zeit.",
    href: "/mittagessen-fuer-firmen",
    cta: "Mittagessen für Firmen",
    image: "/images/menu/haehnchen-curry.png",
    alt: "Hähnchen-Curry mit Reis in der Schale",
  },
  {
    title: "Imbisswagen für die Baustelle",
    text: "Wir stellen einen Wagen auf Ihr Gelände und verkaufen dort Frühstück, Imbiss und Mittagessen.",
    href: "/baustellen-catering",
    cta: "Imbisswagen ansehen",
    image: "/images/catering/wagen-culinarium.jpg",
    alt: "Weißer Culinarium-Verkaufswagen auf einer Baustelle, ein Koch reicht einem Bauarbeiter das Essen",
  },
];

export default async function HomePage() {
  const now = berlinNow();
  // Erst die Woche laden: Gerichte, die schon im Wochenmenü stehen, erscheinen nicht noch einmal darunter.
  const week = await getWeekForHome(now);
  const [menuItems, reviews, reviewStats, instagramPosts] = await Promise.all([
    getMenuItemsWithPhoto(new Set(week?.rows.map((r) => r.menuItemId) ?? [])),
    getReviews(),
    getReviewStats(),
    getInstagramPosts(8),
  ]);
  const status = openStatus(now);
  const todayIdx = (now.getDay() + 6) % 7; // Mo = 0
  const days = week ? groupByDay(week.rows) : [];
  const featuredItems = menuItems.slice(0, 4);
  // Was heute auf dem Plan steht – nur an Werktagen der laufenden Woche.
  const todayItems = week?.isCurrent ? week.rows.filter((r) => r.dayOfWeek === todayIdx).slice(0, 2) : [];
  // Fotoband: erst die Gerichte der Woche, dann weitere von der Karte, jedes Foto nur einmal.
  const bandItems = [
    ...(week?.rows ?? []).map((r) => ({ id: r.menuItemId, name: r.name, price: r.price, image: r.imageUrl, href: "/bestellen" })),
    ...menuItems.slice(4).map((m) => ({ id: m.id, name: m.name, price: Number(m.price), image: m.image, href: m.href })),
  ]
    .filter((item): item is { id: string; name: string; price: number; image: string; href: string } => !!item.image)
    .filter((item, i, all) => all.findIndex((x) => x.image === item.image) === i)
    .slice(0, 10);
  // Zwei Fotos zur Woche: heute zuerst, sonst die ersten Gerichte mit Bild.
  const weekPhotos = week
    ? [...week.rows]
        .sort((a, b) => {
          const da = week.isCurrent ? (a.dayOfWeek - todayIdx + 7) % 7 : a.dayOfWeek;
          const dbb = week.isCurrent ? (b.dayOfWeek - todayIdx + 7) % 7 : b.dayOfWeek;
          return da - dbb;
        })
        .filter((r) => !!r.imageUrl)
        .filter((r, i, all) => all.findIndex((x) => x.imageUrl === r.imageUrl) === i)
        .slice(0, 2)
    : [];

  return (
    <>
      {/* ─── Kopf: ein Foto, darunter die Worte ─── */}
      <section className="bg-warm-50">
        <div className="relative h-[42vh] min-h-[260px] max-h-[520px] md:h-[54vh] overflow-hidden bg-warm-100">
          <Image
            src="/images/menu/hero-bright.png"
            alt="Gedeckter Holztisch mit Schnitzel, Tomatensuppe, Curry, Salat und Brot"
            fill
            priority
            sizes="100vw"
            className="object-cover c-enter-photo"
          />
        </div>
        <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6 pt-8 pb-14 md:pt-10 md:pb-20">
          <h1
            className="c-enter lg:col-span-7 font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-neutral-900"
            style={{ animationDelay: "0.1s" }}
          >
            Frisch gekochtes Mittagessen in Berlin-Karlshorst
          </h1>
          <div className="c-enter lg:col-span-5 lg:pt-2" style={{ animationDelay: "0.2s" }}>
            <p className="text-lg md:text-xl leading-relaxed text-neutral-700">
              Jeden Werktag ein neues Gericht mit Salat ab 6,90 €. Abholen in der Kantine am Biesenhorst
              oder liefern lassen.
            </p>
            {todayItems.length > 0 && (
              <p className="mt-4 text-lg leading-relaxed text-neutral-900">
                <span className="text-neutral-600">Heute auf dem Plan: </span>
                {todayItems.map((item, i) => (
                  <span key={item.menuItemId}>
                    {i > 0 && " oder "}
                    <span className="font-medium">{item.name}</span>{" "}
                    <span className="tabular-nums">{formatCurrency(item.price)}</span>
                  </span>
                ))}
              </p>
            )}
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-x-6 gap-y-4">
              <Link href="/bestellen" className="c-btn">
                Mittagessen bestellen
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <p className="flex items-center gap-2 text-base text-neutral-700">
                <span
                  aria-hidden
                  className={`h-2 w-2 rounded-full ${status.open ? "c-live bg-accent-light text-accent-light" : "bg-neutral-400"}`}
                />
                {status.text}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Fotoband: was aus der Küche kommt, zieht langsam vorbei ─── */}
      {bandItems.length >= 6 && (
        <section className="bg-warm-50 pb-16 md:pb-24" aria-label="Gerichte aus unserer Küche">
          <InView once={false} className="c-band" style={{ "--band-duration": `${bandItems.length * 9}s` } as React.CSSProperties}>
            <div className="c-band__track">
              {[0, 1].map((copy) => (
                <ul
                  key={copy}
                  className={`flex gap-6 ${copy === 1 ? "c-band__copy" : ""}`}
                  aria-hidden={copy === 1 || undefined}
                >
                  {bandItems.map((item) => (
                    <li key={item.id} className="w-[220px] md:w-[300px] shrink-0">
                      <Link href={item.href} tabIndex={copy === 1 ? -1 : undefined} className="block">
                        <div className="c-photo aspect-[4/3]">
                          <Image
                            src={item.image}
                            alt={copy === 1 ? "" : item.name}
                            fill
                            sizes="(max-width: 768px) 220px, 300px"
                            className="object-cover"
                          />
                        </div>
                        <p className="mt-3 flex items-baseline justify-between gap-4 text-base text-neutral-900">
                          <span className="leading-snug">{item.name}</span>
                          <span className="tabular-nums text-neutral-700 shrink-0">{formatCurrency(item.price)}</span>
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </InView>
        </section>
      )}

      {/* ─── Keine Woche eingetragen: sagen, statt eine Lücke zu lassen ─── */}
      {!week && (
        <section className="bg-warm-100 py-20 md:py-28">
          <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-6">
            <h2 className="lg:col-span-6 font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900">
              Das neue Wochenmenü ist in Arbeit
            </h2>
            <div className="lg:col-span-6">
              <p className="text-lg leading-relaxed text-neutral-700">
                Für diese Woche steht noch kein Wochenmenü online. Sobald es feststeht, finden Sie es hier und im
                Wochenplan. Die Gerichte von der Speisekarte sehen Sie schon jetzt.
              </p>
              <Link href="/speisekarte" className="inline-flex items-center gap-2 text-base text-neutral-900 py-2 mt-4">
                <span className="c-link">Zur Speisekarte</span>
                <ArrowRight className="c-arrow h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─── Wochenmenü als Text, daneben zwei Gerichte der Woche ─── */}
      {week && (
        <section className="bg-warm-100 py-20 md:py-28">
          <div className="c-wrap">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
              <h2 className="font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900">
                {week.isCurrent ? "Das Menü dieser Woche" : "Das Menü der kommenden Woche"}
              </h2>
              <Link
                href={`/wochenplan?week=${toISODateLocal(week.weekStart)}`}
                className="inline-flex items-center gap-2 text-base text-neutral-900 py-2 shrink-0"
              >
                <span className="c-link">Wochenplan {formatWeekRange(week.weekStart)}</span>
                <ArrowRight className="c-arrow h-4 w-4" aria-hidden />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
              <InView as="ul" className={`c-rows ${weekPhotos.length === 2 ? "lg:col-span-6" : "lg:col-span-12"}`}>
                {days.map(({ day, items }, rowIndex) => {
                  const today = week.isCurrent && day === todayIdx;
                  return (
                    <li
                      key={day}
                      style={{ "--i": rowIndex } as React.CSSProperties}
                      className="grid grid-cols-[5.5rem_1fr] md:grid-cols-[7.5rem_1fr] gap-x-4 py-4 border-b border-neutral-300 first:pt-0"
                    >
                      <p className={`text-base ${today ? "text-primary font-medium" : "text-neutral-600"}`}>
                        {today ? "Heute" : DAYS_DE[day]}
                      </p>
                      <div className="space-y-2">
                        {items.map((item) => (
                          <div key={item.menuItemId} className="flex items-baseline justify-between gap-4">
                            <p className="text-base md:text-lg leading-snug text-neutral-900">
                              {item.name}
                              {item.note && <span className="block text-base text-neutral-600">{item.note}</span>}
                            </p>
                            <p className="text-base tabular-nums text-neutral-900 shrink-0">
                              {formatCurrency(item.price)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </InView>

              {weekPhotos.length === 2 && (
                <div className="lg:col-span-6 grid grid-cols-2 gap-3 md:gap-6 self-start">
                  {weekPhotos.map((item) => (
                    <Link
                      key={item.menuItemId}
                      href="/bestellen?kategorie=wochenmenue"
                      className="c-photo aspect-[4/5] block"
                      aria-label={`${item.name} bestellen`}
                    >
                      <Image
                        src={item.imageUrl!}
                        alt={item.name}
                        fill
                        sizes="(max-width: 1024px) 50vw, 300px"
                        className="object-cover"
                      />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ─── Gerichte von der Karte ─── */}
      {featuredItems.length === 4 && (
        <section className="bg-warm-50 py-20 md:py-28">
          <div className="c-wrap">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
              <h2 className="font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900">
                Von der Speisekarte
              </h2>
              <Link href="/speisekarte" className="inline-flex items-center gap-2 text-base text-neutral-900 py-2 shrink-0">
                <span className="c-link">Ganze Speisekarte</span>
                <ArrowRight className="c-arrow h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 md:gap-x-6 gap-y-10">
              {featuredItems.map((item) => (
                <Link key={item.id} href={item.href} className="c-card">
                  <div className="c-photo aspect-square">
                    <Image
                      src={item.image!}
                      alt={item.name}
                      fill
                      sizes="(max-width: 1024px) 50vw, 282px"
                      className="object-cover"
                    />
                  </div>
                  <h3 className="font-sans text-base md:text-lg font-medium leading-snug tracking-normal text-neutral-900 mt-4">
                    {item.name}
                  </h3>
                  <p className="text-base tabular-nums text-neutral-700 mt-1">{formatCurrency(item.price)}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── Drei Wege zum Essen ─── */}
      <section className="bg-warm-50 pb-20 md:pb-28">
        <div className="c-wrap">
          <h2 className="font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900 mb-10 md:mb-14">
            Abholen, liefern lassen oder den Wagen holen
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-12">
            {WAYS.map((way) => (
              <Link key={way.title} href={way.href} className="c-card">
                <div className="c-photo aspect-[4/3]">
                  <Image
                    src={way.image}
                    alt={way.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 384px"
                    className="object-cover"
                  />
                </div>
                <h3 className="font-heading text-[22px] md:text-2xl leading-snug text-neutral-900 mt-5">
                  {way.title}
                </h3>
                <p className="text-base leading-relaxed text-neutral-700 mt-2">{way.text}</p>
                <p className="inline-flex items-center gap-2 text-base text-neutral-900 mt-4">
                  <span className="c-link">{way.cta}</span>
                  <ArrowRight className="c-arrow h-4 w-4" aria-hidden />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Besuch: Adresse groß gesetzt, Zeiten und Kontakt ─── */}
      <section id="besuch" className="bg-warm-100 py-20 md:py-28">
        <div className="c-wrap">
          <h2 className="font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900">
            So finden Sie uns
          </h2>
          <p className="mt-6 md:mt-8">
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-heading text-[40px] leading-[1.05] md:text-[84px] md:leading-[1.02] tracking-tight text-neutral-900"
            >
              <span className="c-link">Am alten Flugplatz 100, Karlshorst</span>
            </a>
          </p>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-x-6 gap-y-10 mt-12 md:mt-16">
            <div className="md:col-span-5">
              <h3 className="font-sans text-sm font-medium tracking-normal text-neutral-600 mb-3">Öffnungszeiten</h3>
              <dl className="text-lg tabular-nums">
                <div className="flex justify-between gap-6 py-3 border-b border-neutral-300">
                  <dt className="text-neutral-900">Montag bis Freitag</dt>
                  <dd className="text-neutral-900">06:00 – 14:00</dd>
                </div>
                <div className="flex justify-between gap-6 py-3 border-b border-neutral-300">
                  <dt className="text-neutral-900">Samstag und Sonntag</dt>
                  <dd className="text-neutral-600">geschlossen</dd>
                </div>
              </dl>
            </div>
            <div className="md:col-span-6 md:col-start-7">
              <h3 className="font-sans text-sm font-medium tracking-normal text-neutral-600 mb-3">Kontakt</h3>
              <p className="text-lg leading-relaxed text-neutral-900">
                Culinarium am Biesenhorst
                <br />
                Am alten Flugplatz 100, 10318 Berlin
              </p>
              <p className="mt-4 flex flex-col items-start text-lg text-neutral-900">
                <a href="tel:+493056553364" className="py-1.5">
                  <span className="c-link">030 56553364</span>
                </a>
                <a href="mailto:info@culinarium-berlin.de" className="py-1.5">
                  <span className="c-link">info@culinarium-berlin.de</span>
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Bewertungen (nur echte Einträge aus der Datenbank) ─── */}
      {reviews.length > 0 && (
        <section className="bg-warm-50 py-20 md:py-28">
          <div className="c-wrap">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
              <h2 className="font-heading text-[28px] md:text-[40px] leading-tight text-neutral-900">
                Das sagen unsere Gäste
              </h2>
              <Link href="/bewertungen" className="inline-flex items-center gap-2 text-base text-neutral-900 py-2 shrink-0">
                <span className="c-link">
                  {reviewStats.count > 0
                    ? `${reviewStats.avg.toFixed(1).replace(".", ",")} von 5 aus ${reviewStats.count} Bewertungen`
                    : "Alle Bewertungen"}
                </span>
                <ArrowRight className="c-arrow h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-10">
              {reviews.map((review) => (
                <figure key={review.id} className="border-t border-neutral-300 pt-6">
                  <div className="flex gap-1" role="img" aria-label={`${review.rating} von 5 Sternen`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        aria-hidden
                        className={`h-4 w-4 ${
                          i < review.rating ? "text-primary fill-primary" : "text-neutral-300"
                        }`}
                      />
                    ))}
                  </div>
                  <blockquote className="mt-4 text-lg leading-relaxed text-neutral-900">
                    {review.title && <span className="block font-medium mb-1">{review.title}</span>}
                    <span className="line-clamp-5">{review.comment}</span>
                  </blockquote>
                  <figcaption className="mt-4 text-base text-neutral-600">{review.authorName ?? review.user?.name ?? "Gast"}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <InstagramFeed posts={instagramPosts} />

      {/* ─── Schluss: das eine Markenband ─── */}
      <section className="bg-brand py-20 md:py-28">
        <div className="c-wrap grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-8 lg:items-end">
          <h2 className="lg:col-span-7 font-heading text-[34px] leading-[1.08] md:text-[52px] md:leading-[1.04] text-warm-50">
            Heute Mittag schon bestellt?
          </h2>
          <div className="lg:col-span-5">
            <p className="text-lg leading-relaxed text-warm-100">
              Bestellung in zwei Minuten, auch ohne Kundenkonto. Wir kochen Montag bis Freitag von 6 bis 14 Uhr.
            </p>
            <Link href="/bestellen" className="c-btn c-btn--light mt-6">
              Mittagessen bestellen
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

import { requireAdmin } from "@/lib/require-admin";
import { db } from "@/lib/db";
import { CONTACT_KINDS, COUNTED_PAGES, type ContactKind, type ContactSource } from "@/lib/contact-count";

export const dynamic = "force-dynamic";

const DAYS = 28;
const KIND_LABEL: Record<ContactKind, string> = { PHONE: "Anruf", WHATSAPP: "WhatsApp", FORM: "Formular" };
const SOURCES: { key: ContactSource; label: string }[] = [
  { key: "ADS", label: "Über Google-Anzeige" },
  { key: "OTHER", label: "Alle anderen Besucher" },
];

async function load() {
  const from = new Date(Date.now() - (DAYS - 1) * 86_400_000).toLocaleDateString("sv-SE", {
    timeZone: "Europe/Berlin",
  });
  try {
    return await db.contactCount.findMany({ where: { day: { gte: from } }, orderBy: { day: "desc" } });
  } catch {
    return null; // Tabelle fehlt noch oder Datenbank nicht erreichbar
  }
}

type Row = NonNullable<Awaited<ReturnType<typeof load>>>[number];
const sum = (rows: Row[], kind: ContactKind) =>
  rows.filter((r) => r.kind === kind).reduce((n, r) => n + r.count, 0);

function CountTable({ title, first, lines }: { title: string; first: string; lines: { label: string; rows: Row[] }[] }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 font-heading text-lg font-semibold text-neutral-800">{title}</h2>
      <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-neutral-500">
              <th scope="col" className="px-4 py-3 text-left font-medium">{first}</th>
              {CONTACT_KINDS.map((k) => (
                <th key={k} scope="col" className="px-4 py-3 text-right font-medium">{KIND_LABEL[k]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map(({ label, rows }) => (
              <tr key={label} className="border-b border-neutral-100 last:border-0">
                <th scope="row" className="px-4 py-3 text-left font-normal text-neutral-800">{label}</th>
                {CONTACT_KINDS.map((k) => (
                  <td key={k} className="px-4 py-3 text-right tabular-nums text-neutral-800">{sum(rows, k)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function AdminWerbungPage() {
  await requireAdmin("/admin/werbung");
  const rows = await load();

  const group = (key: "page" | "day") => [...new Set((rows ?? []).map((r) => r[key]))];

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-neutral-800">Werbung</h1>
        <p className="text-sm text-neutral-500">
          Wie viele Besucher in den letzten {DAYS} Tagen Kontakt aufgenommen haben. Gezählt wird der Klick auf
          Telefonnummer oder WhatsApp und das abgeschickte Catering-Formular, je Besuch höchstens einmal. Ob danach
          wirklich telefoniert wurde, sieht die Webseite nicht.
        </p>
      </div>

      {rows === null ? (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Die Zahlen konnten nicht geladen werden.
        </p>
      ) : (
        <>
          <CountTable
            title="Woher die Besucher kamen"
            first="Herkunft"
            lines={SOURCES.map((s) => ({ label: s.label, rows: rows.filter((r) => r.source === s.key) }))}
          />
          {rows.length === 0 ? (
            <p className="text-sm text-neutral-500">In diesem Zeitraum hat noch niemand Kontakt aufgenommen.</p>
          ) : (
            <>
              <CountTable
                title="Auf welcher Seite"
                first="Seite"
                lines={group("page").map((p) => ({
                  label: COUNTED_PAGES[p] ?? "Sonstige Seiten",
                  rows: rows.filter((r) => r.page === p),
                }))}
              />
              <CountTable
                title="An welchem Tag"
                first="Tag"
                lines={group("day").map((d) => ({
                  label: d.split("-").reverse().join("."),
                  rows: rows.filter((r) => r.day === d),
                }))}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}

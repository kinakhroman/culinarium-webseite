import { requireAdmin } from "@/lib/require-admin";
import { db } from "@/lib/db";
import { KITCHEN_TASK } from "@/lib/kitchen-agent/run";
import { parseDocs } from "@/lib/kitchen-agent/docs-result";
import TenderList from "@/components/admin/tender-list";

export const dynamic = "force-dynamic";

const dateTime = (d: Date) =>
  d.toLocaleString("de-DE", {
    timeZone: "Europe/Berlin",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

async function load() {
  try {
    const [rows, lastRun] = await Promise.all([
      db.kitchenTender.findMany({ orderBy: { publishedAt: "desc" }, take: 500 }),
      db.agentLog.findFirst({ where: { taskName: KITCHEN_TASK }, orderBy: { createdAt: "desc" } }),
    ]);
    return { rows, lastRun, failed: false };
  } catch {
    return { rows: [], lastRun: null, failed: true };
  }
}

export default async function AdminAusschreibungenPage() {
  await requireAdmin("/admin/ausschreibungen");
  const { rows, lastRun, failed } = await load();
  const now = new Date();

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-neutral-800">Ausschreibungen für die Küche</h1>
        <p className="text-sm text-neutral-500">
          Nur Verpflegung und Catering in Berlin und Brandenburg. Bauausschreibungen von Burck Bau stehen hier nicht.
        </p>
      </div>
      {failed && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Die Ausschreibungen konnten nicht geladen werden.
        </p>
      )}
      <TenderList
        lastRun={
          lastRun
            ? { at: dateTime(lastRun.createdAt), ok: lastRun.status !== "ERROR", message: lastRun.message ?? "" }
            : null
        }
        tenders={rows.map((t) => ({
          id: t.id,
          source: t.source,
          planned: t.kind === "PLANNED",
          title: t.title,
          buyer: t.buyer,
          place: t.place,
          summary: t.summary,
          url: t.url,
          value: t.value,
          rating: t.rating,
          reasons: t.reasons.split("\n"),
          docs: parseDocs(t.docsResult),
          status: t.status,
          note: t.note ?? "",
          published: t.publishedAt.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" }),
          deadline: t.deadline ? dateTime(t.deadline) : null,
          deadlineTime: t.deadline?.getTime() ?? null,
          daysLeft: t.deadline ? Math.ceil((t.deadline.getTime() - now.getTime()) / 86_400_000) : null,
          expired: !!t.deadline && t.deadline < now,
        }))}
      />
    </div>
  );
}

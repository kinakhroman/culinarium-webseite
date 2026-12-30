import { db } from "@/lib/db";
import { sendMail } from "@/lib/mailer";
import { sendTelegramMessage } from "@/lib/telegram";

const NOTIFY_EMAIL = "info@culinarium-berlin.de";

type Outcome = { label: string; ok: boolean; error?: string };

/**
 * Meldet abgelehnte Beiträge per Mail (und Telegram, falls eingerichtet).
 * Ohne diese Meldung fiel im Dezember 2026 tagelang nicht auf, dass Meta den
 * Zugang gesperrt hatte: Der Zeitplan lief grün, veröffentlicht wurde nichts.
 *
 * Höchstens eine Meldung pro Tag: Gab es heute vor diesem Lauf (`runStart`)
 * schon einen Fehlschlag, ist die Meldung bereits raus.
 * Wirft nie, damit ein Problem beim Melden den Lauf nicht abbricht.
 */
export async function alertFailedPosts(what: string, outcomes: Outcome[], runStart: Date): Promise<boolean> {
  const failed = outcomes.filter((o) => !o.ok);
  if (failed.length === 0) return false;
  try {
    const startOfDay = new Date(runStart);
    startOfDay.setHours(0, 0, 0, 0);
    const earlier = await db.socialPost.count({
      where: { status: "FAILED", createdAt: { gte: startOfDay, lt: runStart } },
    });
    if (earlier > 0) return false;

    const { subject, text } = failedPostsMessage(what, outcomes);
    const [mail, telegram] = await Promise.all([
      sendMail({ to: NOTIFY_EMAIL, subject, text }),
      sendTelegramMessage({ text: escapeHtml(text) }),
    ]);
    return mail || telegram;
  } catch (e) {
    console.error("[social-alert] Meldung fehlgeschlagen:", e);
    return false;
  }
}

export function failedPostsMessage(what: string, outcomes: Outcome[]): { subject: string; text: string } {
  const failed = outcomes.filter((o) => !o.ok);
  const done = outcomes.filter((o) => o.ok);
  const accessLost = failed.some((o) => /access token|session has/i.test(o.error ?? ""));
  const lines = [
    `Dieser Beitrag wurde nicht überall veröffentlicht: ${what}`,
    "",
    ...failed.map((o) => `Abgelehnt: ${o.label} (${o.error || "ohne Begründung"})`),
    ...done.map((o) => `Veröffentlicht: ${o.label}`),
    "",
    accessLost
      ? "Der Zugang zu Facebook und Instagram ist abgelaufen oder gesperrt. Er muss bei Meta neu erstellt und auf dem Server eingetragen werden. Bis dahin erscheint kein Beitrag automatisch."
      : "Bitte prüfen, ob der Beitrag von Hand nachgeholt werden soll.",
    "",
    "Diese Meldung kommt höchstens einmal am Tag.",
  ];
  return { subject: "Beitrag auf Instagram oder Facebook abgelehnt", text: lines.join("\n") };
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

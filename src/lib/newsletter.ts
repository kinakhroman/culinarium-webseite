import { createHash, randomBytes } from "crypto";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/mailer";
import { normalizeEmail } from "@/lib/unsubscribe";
import { NEWSLETTER_CONSENT_TEXT } from "@/lib/constants";

/**
 * Newsletter-Anmeldung mit Bestätigungsmail (Double-Opt-in).
 *
 * Eine Adresse kommt erst in den Verteiler (MailingRecipient), wenn der Empfänger
 * den Link aus der Bestätigungsmail geöffnet und dort bestätigt hat. Der Eintrag in
 * NewsletterSignup bleibt danach als Nachweis der Einwilligung stehen.
 *
 * Gesperrte Adressen (isActive=false) bekommen keine Bestätigungsmail und werden
 * hier nie wieder aktiviert. Das geht nur bewusst über den Schalter im Admin.
 */
const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://culinarium-berlin.de";

const DAY_MS = 24 * 60 * 60 * 1000;
/** So lange gilt der Bestätigungslink. */
const VALID_MS = 7 * DAY_MS;
/** Höchstens so viele Bestätigungsmails pro Adresse und Tag. */
const MAX_PER_ADDRESS = 3;
/** Notbremse: höchstens so viele offene Anmeldungen pro Stunde insgesamt. */
const MAX_PER_HOUR = 60;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Löscht Anmeldungen, die nie bestätigt wurden und deren Link abgelaufen ist. */
export async function deleteExpiredSignups(): Promise<void> {
  await db.newsletterSignup.deleteMany({
    where: { confirmedAt: null, requestedAt: { lt: new Date(Date.now() - VALID_MS) } },
  });
}

/**
 * "sent" heißt nur „Anfrage angenommen“. Ob die Adresse schon im Verteiler steht
 * oder gesperrt ist, darf die Webseite nicht verraten.
 */
export type SignupResult = "sent" | "busy" | "failed";

export async function requestSignup(rawEmail: string): Promise<SignupResult> {
  const email = normalizeEmail(rawEmail);
  await deleteExpiredSignups();

  const recipient = await db.mailingRecipient.findUnique({ where: { email } });
  if (recipient && !recipient.isActive) return "sent";

  const now = Date.now();
  const [forAddress, lastHour] = await Promise.all([
    db.newsletterSignup.count({ where: { email, requestedAt: { gt: new Date(now - DAY_MS) } } }),
    db.newsletterSignup.count({
      where: { confirmedAt: null, requestedAt: { gt: new Date(now - DAY_MS / 24) } },
    }),
  ]);
  if (forAddress >= MAX_PER_ADDRESS) return "sent";
  if (lastHour >= MAX_PER_HOUR) return "busy";

  const token = randomBytes(32).toString("hex");
  const signup = await db.newsletterSignup.create({
    data: { email, tokenHash: hashToken(token), consentText: NEWSLETTER_CONSENT_TEXT },
  });

  const link = `${BASE_URL}/newsletter/bestaetigen?t=${token}`;
  const ok = await sendMail({
    to: email,
    subject: "Bitte bestätigen Sie Ihre Anmeldung zum Wochenmenü",
    text: confirmText(link),
    html: confirmHtml(link),
  });
  if (!ok) {
    await db.newsletterSignup.delete({ where: { id: signup.id } });
    return "failed";
  }
  return "sent";
}

export type ConfirmResult = "confirmed" | "invalid" | "blocked";

export async function confirmSignup(token: string): Promise<ConfirmResult> {
  if (!/^[0-9a-f]{64}$/.test(token)) return "invalid";
  const signup = await db.newsletterSignup.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!signup) return "invalid";

  const recipient = await db.mailingRecipient.findUnique({ where: { email: signup.email } });
  // Wer sich inzwischen abgemeldet hat, wird über einen alten Link nicht wieder aufgenommen.
  if (recipient && !recipient.isActive) return "blocked";
  if (signup.confirmedAt) return recipient ? "confirmed" : "invalid";
  if (signup.requestedAt.getTime() < Date.now() - VALID_MS) return "invalid";

  await db.$transaction([
    db.newsletterSignup.update({ where: { id: signup.id }, data: { confirmedAt: new Date() } }),
    db.mailingRecipient.upsert({
      where: { email: signup.email },
      update: {},
      create: { email: signup.email, isActive: true },
    }),
  ]);
  return "confirmed";
}

/** Letzter Einwilligungsnachweis je Adresse, für die Anzeige im Admin. */
export async function getConsentDates(): Promise<Map<string, string>> {
  try {
    const rows = await db.newsletterSignup.findMany({
      where: { confirmedAt: { not: null } },
      select: { email: true, confirmedAt: true },
      orderBy: { confirmedAt: "asc" },
    });
    return new Map(rows.map((r) => [r.email, r.confirmedAt!.toISOString()]));
  } catch {
    // Tabelle evtl. noch nicht migriert
    return new Map();
  }
}

// Die Bestätigungsmail enthält bewusst keine Werbung, sondern nur die Rückfrage.
function confirmText(link: string): string {
  return [
    "Guten Tag,",
    "",
    "diese Adresse wurde auf culinarium-berlin.de für unser Wochenmenü per E-Mail angemeldet.",
    "Bitte bestätigen Sie die Anmeldung über diesen Link:",
    "",
    link,
    "",
    "Der Link gilt sieben Tage. Erst nach der Bestätigung schicken wir Ihnen das Wochenmenü.",
    "",
    "Sie haben sich nicht angemeldet? Dann müssen Sie nichts tun. Ohne Bestätigung bekommen Sie kein Wochenmenü von uns.",
    "",
    "Culinarium am Biesenhorst",
    "Am alten Flugplatz 100, 10318 Berlin",
    "",
    `Impressum: ${BASE_URL}/impressum`,
    `Datenschutz: ${BASE_URL}/datenschutz`,
  ].join("\n");
}

function confirmHtml(link: string): string {
  const soft = "color:#7A6A56;font-size:13px;line-height:1.6;";
  return `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F8F1E7;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#221A12;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F8F1E7;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fff;border-radius:8px;overflow:hidden;">
        <tr><td style="background:#4A2410;padding:20px 28px;color:#F8F1E7;font-size:17px;font-weight:600;">Culinarium am Biesenhorst</td></tr>
        <tr><td style="padding:28px;font-size:16px;line-height:1.55;">
          <p style="margin:0 0 14px;">Guten Tag,</p>
          <p style="margin:0 0 22px;">diese Adresse wurde auf culinarium-berlin.de für unser Wochenmenü per E-Mail angemeldet. Bitte bestätigen Sie die Anmeldung:</p>
          <p style="margin:0 0 22px;"><a href="${link}" style="display:inline-block;background:#A8301A;color:#fff;text-decoration:none;font-weight:600;padding:13px 26px;border-radius:999px;">Anmeldung bestätigen</a></p>
          <p style="margin:0 0 14px;">Der Link gilt sieben Tage. Erst nach der Bestätigung schicken wir Ihnen das Wochenmenü.</p>
          <p style="margin:0 0 14px;">Sie haben sich nicht angemeldet? Dann müssen Sie nichts tun. Ohne Bestätigung bekommen Sie kein Wochenmenü von uns.</p>
          <p style="margin:0;${soft}">Falls der Knopf nicht funktioniert, kopieren Sie diese Adresse in den Browser:<br><a href="${link}" style="color:#4A2410;word-break:break-all;">${link}</a></p>
        </td></tr>
        <tr><td style="padding:16px 28px 22px;border-top:1px solid #EFE3D2;${soft}">
          Am alten Flugplatz 100, 10318 Berlin<br>
          <a href="${BASE_URL}/impressum" style="color:#4A2410;">Impressum</a> &middot; <a href="${BASE_URL}/datenschutz" style="color:#4A2410;">Datenschutz</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "../../../../../auth";

export const dynamic = "force-dynamic";

/** Admin-Session ODER MENU_API_KEY (Header x-api-key/Bearer ODER ?key=). */
async function authorized(req: Request): Promise<boolean> {
  const url = new URL(req.url);
  const keyParam = url.searchParams.get("key") || "";
  const header =
    req.headers.get("x-api-key") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";
  const apiKey = process.env.MENU_API_KEY;
  if (apiKey && (header === apiKey || keyParam === apiKey)) return true;
  const session = await auth();
  return !!session?.user && session.user.role === "ADMIN";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Normalisiert eine Adresse: trimmt, kleinschreibt, ersetzt Unicode-Bindestriche durch "-". */
function normalizeEmail(raw: string): string {
  return String(raw)
    .trim()
    .toLowerCase()
    .replace(/[‐-―−]/g, "-"); // –, —, − u.a. -> ASCII-Hyphen
}

/** Zerlegt einen eingefügten Block (Komma/Semikolon/Whitespace/Zeilen) in Adressen. */
function parseList(input: unknown): string[] {
  if (Array.isArray(input)) return input.map((x) => normalizeEmail(String(x)));
  return String(input || "")
    .split(/[\s,;]+/)
    .map(normalizeEmail)
    .filter(Boolean);
}

/** Liste aller Empfänger (neueste zuerst). */
export async function GET(req: Request) {
  if (!(await authorized(req))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  const recipients = await db.mailingRecipient.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ recipients });
}

/**
 * Empfänger anlegen. Drei Modi:
 *   { email, name }     – einzeln
 *   { email, blocked: true } – Adresse sperren, auch wenn sie noch nicht im Verteiler steht
 *   { emails: "..."|[] } – Sammel-Import (Komma/Semikolon/Zeilen getrennt)
 */
export async function POST(req: Request) {
  if (!(await authorized(req))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));

  // Sammel-Import
  if (body.emails != null) {
    const list = parseList(body.emails);
    const seen = new Set<string>();
    const valid: string[] = [];
    const invalid: string[] = [];
    for (const e of list) {
      if (seen.has(e)) continue;
      seen.add(e);
      if (EMAIL_RE.test(e)) valid.push(e);
      else invalid.push(e);
    }
    // Abgemeldete Adressen (isActive=false) sind ein Sperrvermerk: Ein
    // Sammel-Import darf sie NICHT wieder aktivieren (Beschwerde 20.11.2026).
    // Bewusstes Reaktivieren geht nur über den Schalter im Admin.
    let added = 0;
    const blocked: string[] = [];
    for (const email of valid) {
      const existing = await db.mailingRecipient.findUnique({ where: { email } });
      if (existing) {
        if (!existing.isActive) blocked.push(email);
        continue;
      }
      await db.mailingRecipient.create({ data: { email, isActive: true } });
      added++;
    }
    return NextResponse.json({ added, invalid, blocked, total: valid.length });
  }

  // Einzeln
  const email = normalizeEmail(String(body.email || ""));
  const name = body.name ? String(body.name).trim() : null;
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Ungültige E-Mail-Adresse" }, { status: 400 });
  }
  if (body.blocked === true) {
    const recipient = await db.mailingRecipient.upsert({
      where: { email },
      update: { isActive: false },
      create: { email, name, isActive: false },
    });
    return NextResponse.json({ recipient });
  }
  // Auch einzeln gilt der Sperrvermerk: eine abgemeldete Adresse wird nicht
  // durch erneutes Eintragen reaktiviert.
  const existing = await db.mailingRecipient.findUnique({ where: { email } });
  if (existing && !existing.isActive) {
    return NextResponse.json(
      { error: "Diese Adresse hat sich abgemeldet und bleibt gesperrt." },
      { status: 409 }
    );
  }
  const recipient = await db.mailingRecipient.upsert({
    where: { email },
    update: { name },
    create: { email, name, isActive: true },
  });
  return NextResponse.json({ recipient });
}

/** Aktiv-Status umschalten: PATCH { id, isActive } */
export async function PATCH(req: Request) {
  if (!(await authorized(req))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "id fehlt" }, { status: 400 });
  const recipient = await db.mailingRecipient.update({
    where: { id },
    data: { isActive: Boolean(body.isActive) },
  });
  return NextResponse.json({ recipient });
}

/**
 * Empfänger löschen: DELETE ?id=...
 * Gesperrte Adressen bleiben stehen: Mit dem Eintrag ginge auch die Sperre verloren,
 * und der nächste Import würde die Person wieder anschreiben.
 */
export async function DELETE(req: Request) {
  if (!(await authorized(req))) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!id) return NextResponse.json({ error: "id fehlt" }, { status: 400 });
  // Bedingung im Löschbefehl selbst, damit eine gleichzeitige Abmeldung nicht verloren geht.
  const { count } = await db.mailingRecipient.deleteMany({ where: { id, isActive: true } });
  if (count === 0) {
    return NextResponse.json(
      { error: "Gesperrte Adressen können nicht gelöscht werden, sonst geht die Sperre verloren." },
      { status: 409 }
    );
  }
  return NextResponse.json({ ok: true });
}

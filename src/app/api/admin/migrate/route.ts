import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "../../../../../auth";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * Review: Bewertungen ohne Kundenkonto (QR-Code im Lokal).
 * Neue Spalte authorName, userId wird optional. Mehrfach ausführbar.
 */
async function migrateReview(): Promise<string> {
  try {
    await db.$executeRawUnsafe(
      "ALTER TABLE `Review` ADD COLUMN IF NOT EXISTS `authorName` VARCHAR(191) NULL"
    );
    try {
      await db.$executeRawUnsafe("ALTER TABLE `Review` DROP FOREIGN KEY `Review_userId_fkey`");
    } catch {
      /* FK existiert evtl. schon nicht mehr – ignorieren */
    }
    await db.$executeRawUnsafe("ALTER TABLE `Review` MODIFY `userId` VARCHAR(191) NULL");
    try {
      await db.$executeRawUnsafe(
        "ALTER TABLE `Review` ADD CONSTRAINT `Review_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE"
      );
    } catch {
      /* FK existiert bereits – ignorieren */
    }
    return "ok";
  } catch (e) {
    return `Fehler: ${e instanceof Error ? e.message : "unbekannt"}`;
  }
}

/** Newsletter-Anmeldungen mit Bestätigungsmail (Nachweis der Einwilligung). Mehrfach ausführbar. */
async function migrateNewsletter(): Promise<string> {
  try {
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`NewsletterSignup\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`email\` VARCHAR(191) NOT NULL,
        \`tokenHash\` VARCHAR(191) NOT NULL,
        \`consentText\` TEXT NOT NULL,
        \`requestedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`confirmedAt\` DATETIME(3) NULL,
        PRIMARY KEY (\`id\`),
        UNIQUE INDEX \`NewsletterSignup_tokenHash_key\`(\`tokenHash\`),
        INDEX \`NewsletterSignup_email_idx\`(\`email\`)
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);
    return "ok";
  } catch (e) {
    return `Fehler: ${e instanceof Error ? e.message : "unbekannt"}`;
  }
}

/** Ausschreibungen für die Küche (Küchen-Agent). Mehrfach ausführbar. */
async function migrateTenders(): Promise<string> {
  try {
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`KitchenTender\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`externalKey\` VARCHAR(191) NOT NULL,
        \`source\` VARCHAR(191) NOT NULL,
        \`kind\` VARCHAR(191) NOT NULL DEFAULT 'OPEN',
        \`title\` VARCHAR(500) NOT NULL,
        \`buyer\` VARCHAR(191) NULL,
        \`place\` VARCHAR(191) NULL,
        \`summary\` TEXT NULL,
        \`url\` TEXT NOT NULL,
        \`value\` DOUBLE NULL,
        \`deadline\` DATETIME(3) NULL,
        \`publishedAt\` DATETIME(3) NOT NULL,
        \`rating\` VARCHAR(191) NOT NULL,
        \`reasons\` TEXT NOT NULL,
        \`status\` VARCHAR(191) NOT NULL DEFAULT 'NEW',
        \`note\` TEXT NULL,
        \`notifiedAt\` DATETIME(3) NULL,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        \`updatedAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        UNIQUE INDEX \`KitchenTender_externalKey_key\`(\`externalKey\`),
        INDEX \`KitchenTender_status_idx\`(\`status\`),
        INDEX \`KitchenTender_deadline_idx\`(\`deadline\`)
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);
    // Seit 30.12.2026: Ergebnis aus den Vergabeunterlagen
    await db.$executeRawUnsafe("ALTER TABLE `KitchenTender` ADD COLUMN IF NOT EXISTS `docsCheckedAt` DATETIME(3) NULL");
    await db.$executeRawUnsafe("ALTER TABLE `KitchenTender` ADD COLUMN IF NOT EXISTS `docsResult` TEXT NULL");
    return "ok";
  } catch (e) {
    return `Fehler: ${e instanceof Error ? e.message : "unbekannt"}`;
  }
}

/** Tageszahlen für Anruf, WhatsApp und Formular (Seite „Werbung“). Mehrfach ausführbar. */
async function migrateContacts(): Promise<string> {
  try {
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`ContactCount\` (
        \`day\` VARCHAR(10) NOT NULL,
        \`kind\` VARCHAR(20) NOT NULL,
        \`source\` VARCHAR(20) NOT NULL,
        \`page\` VARCHAR(100) NOT NULL,
        \`count\` INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (\`day\`, \`kind\`, \`source\`, \`page\`)
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);
    return "ok";
  } catch (e) {
    return `Fehler: ${e instanceof Error ? e.message : "unbekannt"}`;
  }
}

/**
 * POST /api/admin/migrate – legt fehlende Tabellen idempotent an.
 * Nötig, weil der Hostinger-Build-Container die DB nicht erreicht
 * (prisma db push läuft dort ins Leere); die laufende App erreicht sie.
 * Auth: Admin-Session ODER x-api-key === MENU_API_KEY.
 */
export async function POST(req: Request) {
  const session = await auth();
  const isAdmin = !!session?.user && session.user.role === "ADMIN";
  const token =
    req.headers.get("x-api-key") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";
  const tokenOk = !!process.env.MENU_API_KEY && token === process.env.MENU_API_KEY;
  if (!isAdmin && !tokenOk) {
    return NextResponse.json({ error: "Nicht autorisiert" }, { status: 401 });
  }

  const results: Record<string, string> = {};

  // ?only=review|newsletter|tenders|contacts: nur diese Tabelle anpassen, Speisekarte und Rest unberührt lassen.
  const only = new URL(req.url).searchParams.get("only");
  if (only !== null) {
    if (only === "review") results.Review = await migrateReview();
    else if (only === "newsletter") results.NewsletterSignup = await migrateNewsletter();
    else if (only === "tenders") results.KitchenTender = await migrateTenders();
    else if (only === "contacts") results.ContactCount = await migrateContacts();
    else return NextResponse.json({ error: "Unbekannter Wert für only" }, { status: 400 });
    return NextResponse.json({ success: true, tables: results });
  }
  results.Review = await migrateReview();
  results.NewsletterSignup = await migrateNewsletter();
  results.KitchenTender = await migrateTenders();
  results.ContactCount = await migrateContacts();

  try {
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`Inquiry\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`type\` VARCHAR(191) NOT NULL,
        \`name\` VARCHAR(191) NOT NULL,
        \`email\` VARCHAR(191) NULL,
        \`phone\` VARCHAR(191) NULL,
        \`subject\` VARCHAR(191) NULL,
        \`message\` TEXT NULL,
        \`company\` VARCHAR(191) NULL,
        \`site\` VARCHAR(191) NULL,
        \`people\` INT NULL,
        \`status\` VARCHAR(191) NOT NULL DEFAULT 'NEW',
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        INDEX \`Inquiry_type_idx\`(\`type\`),
        INDEX \`Inquiry_status_idx\`(\`status\`)
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);
    results.Inquiry = "ok";
  } catch (e) {
    results.Inquiry = `Fehler: ${e instanceof Error ? e.message : "unbekannt"}`;
  }

  // Fester E-Mail-Verteiler für den Wochenmenü-Versand (freitags)
  try {
    await db.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS \`MailingRecipient\` (
        \`id\` VARCHAR(191) NOT NULL,
        \`email\` VARCHAR(191) NOT NULL,
        \`name\` VARCHAR(191) NULL,
        \`isActive\` BOOLEAN NOT NULL DEFAULT true,
        \`createdAt\` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        PRIMARY KEY (\`id\`),
        UNIQUE INDEX \`MailingRecipient_email_key\`(\`email\`)
      ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
    `);
    results.MailingRecipient = "ok";
  } catch (e) {
    results.MailingRecipient = `Fehler: ${e instanceof Error ? e.message : "unbekannt"}`;
  }

  // Order: Zahlungs-Spalten (MariaDB unterstützt IF NOT EXISTS)
  try {
    await db.$executeRawUnsafe(
      "ALTER TABLE `Order` ADD COLUMN IF NOT EXISTS `paymentStatus` VARCHAR(191) NOT NULL DEFAULT 'ON_SITE'"
    );
    await db.$executeRawUnsafe(
      "ALTER TABLE `Order` ADD COLUMN IF NOT EXISTS `stripeSessionId` VARCHAR(191) NULL"
    );
    results.OrderPayment = "ok";
  } catch (e) {
    results.OrderPayment = `Fehler: ${e instanceof Error ? e.message : "unbekannt"}`;
  }

  // Order.userId nullable machen (Gast-Bestellungen ohne Konto).
  // Der Fremdschlüssel verhindert ein direktes MODIFY -> lösen, ändern, neu setzen.
  try {
    // 1. Fremdschlüssel lösen (falls vorhanden)
    try {
      await db.$executeRawUnsafe("ALTER TABLE `Order` DROP FOREIGN KEY `Order_userId_fkey`");
    } catch {
      /* FK existiert evtl. schon nicht mehr – ignorieren */
    }
    // 2. Spalte auf nullable umstellen (idempotent)
    await db.$executeRawUnsafe("ALTER TABLE `Order` MODIFY `userId` VARCHAR(191) NULL");
    // 3. Fremdschlüssel neu setzen: Konto gelöscht -> Bestellung wird Gast-Bestellung
    try {
      await db.$executeRawUnsafe(
        "ALTER TABLE `Order` ADD CONSTRAINT `Order_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE"
      );
    } catch {
      /* FK existiert bereits – ignorieren */
    }
    results.OrderGuest = "ok";
  } catch (e) {
    results.OrderGuest = `Fehler: ${e instanceof Error ? e.message : "unbekannt"}`;
  }

  // Speisekarte: traditionelle Standard-Gerichte (idempotent per Slug).
  // Fotos liegen unter public/images/menu/{slug}.png (per menuImage-Fallback).
  try {
    const classics: {
      name: string;
      cat: string;
      price: number;
      veg: boolean;
      sort: number;
      desc: string;
    }[] = [
      { name: "Soljanka", cat: "vorspeisen", price: 5.9, veg: false, sort: 4,
        desc: "Herzhafte osteuropäische Soljanka mit Wurst, Gewürzgurke und saurer Sahne" },
      { name: "Currywurst mit Pommes", cat: "hauptgerichte", price: 7.9, veg: false, sort: 10,
        desc: "Berliner Klassiker: Currywurst mit hausgemachter Currysauce und knusprigen Pommes" },
      { name: "Königsberger Klopse", cat: "hauptgerichte", price: 9.9, veg: false, sort: 11,
        desc: "Zarte Kalbsklopse in feiner Kapernsauce mit Salzkartoffeln" },
      { name: "Gefüllte Paprika mit Hackfleisch", cat: "hauptgerichte", price: 9.9, veg: false, sort: 12,
        desc: "Paprika gefüllt mit würzigem Hackfleisch und Reis in Tomatensauce" },
      { name: "Rinderroulade mit Rotkohl und Klößen", cat: "hauptgerichte", price: 13.9, veg: false, sort: 13,
        desc: "Klassische Rinderroulade mit Speck, Gurke und Zwiebel, dazu Rotkohl und Klöße" },
      { name: "Frikadellen mit Kartoffelsalat", cat: "hauptgerichte", price: 8.9, veg: false, sort: 14,
        desc: "Hausgemachte Frikadellen (Buletten) mit cremigem Kartoffelsalat" },
      { name: "Bratwurst mit Sauerkraut", cat: "hauptgerichte", price: 8.5, veg: false, sort: 15,
        desc: "Gegrillte Bratwurst mit deftigem Sauerkraut und Kartoffelpüree" },
      { name: "Kartoffelsalat", cat: "beilagen", price: 3.5, veg: true, sort: 10,
        desc: "Cremiger hausgemachter Kartoffelsalat mit Schnittlauch" },
      { name: "Rote Grütze mit Vanillesauce", cat: "desserts", price: 4.9, veg: true, sort: 10,
        desc: "Fruchtige rote Grütze mit cremiger Vanillesauce" },
    ];
    let n = 0;
    for (const c of classics) {
      const slug = slugify(c.name);
      const base = {
        name: c.name,
        description: c.desc,
        price: c.price,
        isAvailable: true,
        isVegetarian: c.veg,
        sortOrder: c.sort,
        category: { connect: { slug: c.cat } },
      };
      await db.menuItem.upsert({ where: { slug }, update: base, create: { slug, ...base } });
      n++;
    }
    results.Speisekarte = `ok (${n})`;
  } catch (e) {
    results.Speisekarte = `Fehler: ${e instanceof Error ? e.message : "unbekannt"}`;
  }

  return NextResponse.json({ success: true, tables: results });
}

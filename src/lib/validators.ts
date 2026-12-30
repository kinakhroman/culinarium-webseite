import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name muss mindestens 2 Zeichen haben"),
  email: z.string().email("Ungültige E-Mail-Adresse"),
  password: z.string().min(8, "Passwort muss mindestens 8 Zeichen haben"),
  phone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Ungültige E-Mail-Adresse"),
  password: z.string().min(1, "Passwort ist erforderlich"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Ungültige E-Mail-Adresse"),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Ungültige E-Mail-Adresse"),
  code: z.string().regex(/^\d{6}$/, "Code besteht aus 6 Ziffern"),
  password: z.string().min(8, "Passwort muss mindestens 8 Zeichen haben"),
});

export const menuItemSchema = z.object({
  name: z.string().min(1, "Name ist erforderlich"),
  description: z.string().min(1, "Beschreibung ist erforderlich"),
  price: z.number().positive("Preis muss positiv sein"),
  categoryId: z.string().min(1, "Kategorie ist erforderlich"),
  imageUrl: z.string().optional(),
  isAvailable: z.boolean().default(true),
  isVegetarian: z.boolean().default(false),
  isVegan: z.boolean().default(false),
  isGlutenFree: z.boolean().default(false),
  allergens: z.string().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Name ist erforderlich"),
  description: z.string().optional(),
  sortOrder: z.number().default(0),
  isActive: z.boolean().default(true),
});

export const orderSchema = z.object({
  orderType: z.enum(["PICKUP", "DELIVERY"]),
  requestedTime: z.string().optional(),
  notes: z.string().optional(),
  deliveryStreet: z.string().optional(),
  deliveryHouseNumber: z.string().optional(),
  deliveryPostalCode: z.string().optional(),
  deliveryCity: z.string().optional(),
  // Gast-Bestellung (nur relevant, wenn nicht eingeloggt – serverseitig erzwungen)
  guestName: z.string().optional(),
  guestEmail: z.string().email("Ungültige E-Mail-Adresse").optional().or(z.literal("")),
  guestPhone: z.string().optional(),
  items: z.array(
    z.object({
      menuItemId: z.string(),
      quantity: z.number().int().positive(),
      notes: z.string().optional(),
    })
  ).min(1, "Mindestens ein Artikel ist erforderlich"),
}).superRefine((data, ctx) => {
  // Bei Lieferung sind Adressfelder Pflicht
  if (data.orderType === "DELIVERY") {
    const required: [keyof typeof data, string][] = [
      ["deliveryStreet", "Straße"],
      ["deliveryHouseNumber", "Hausnummer"],
      ["deliveryPostalCode", "PLZ"],
      ["deliveryCity", "Ort"],
    ];
    for (const [field, label] of required) {
      if (!data[field] || String(data[field]).trim() === "") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [field],
          message: `${label} ist für die Lieferung erforderlich`,
        });
      }
    }
  }
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().optional(),
  comment: z.string().min(10, "Bewertung muss mindestens 10 Zeichen haben"),
});

/** Bewertung ohne Kundenkonto (QR-Code im Lokal). `website` ist ein Köder für Bots. */
export const guestReviewSchema = z.object({
  name: z.string().trim().min(2, "Bitte einen Namen angeben").max(40),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Bitte mindestens 10 Zeichen schreiben").max(800),
  website: z.string().optional(),
});

export const newsletterSignupSchema = z.object({
  email: z.string().trim().max(190).email(),
  website: z.string().nullish(),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name ist erforderlich"),
  email: z.string().email("Ungültige E-Mail-Adresse"),
  subject: z.string().min(1, "Betreff ist erforderlich"),
  message: z.string().min(10, "Nachricht muss mindestens 10 Zeichen haben"),
});

export const profileSchema = z.object({
  name: z.string().min(2, "Name muss mindestens 2 Zeichen haben"),
  phone: z.string().optional(),
  street: z.string().optional(),
  houseNumber: z.string().optional(),
  postalCode: z.string().optional(),
  city: z.string().optional(),
});

export const cateringInquirySchema = z.object({
  company: z.string().optional(),
  contactName: z.string().min(2, "Name ist erforderlich"),
  site: z.string().min(2, "Baustelle / Ort ist erforderlich"),
  people: z.string().optional(),
  phone: z.string().min(5, "Telefonnummer ist erforderlich"),
  email: z.string().email("Ungültige E-Mail-Adresse").optional().or(z.literal("")),
  message: z.string().optional(),
});

export const weeklyPlanItemInputSchema = z.object({
  dayOfWeek: z.number().int().min(0).max(6),
  name: z.string().min(1, "Gericht ist erforderlich"),
  description: z.string().optional().default(""),
  price: z.number().nonnegative().default(0),
  category: z.string().optional(),
  note: z.string().optional(),
  isVegetarian: z.boolean().optional(),
  isVegan: z.boolean().optional(),
});

export const weeklyPlanSchema = z.object({
  // ISO-Datum (YYYY-MM-DD) des Montags; fehlt es, wird der aktuelle Montag genommen
  weekStart: z.string().optional(),
  items: z.array(weeklyPlanItemInputSchema).min(1, "Mindestens ein Gericht erforderlich"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type MenuItemInput = z.infer<typeof menuItemSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type OrderInput = z.infer<typeof orderSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type CateringInquiryInput = z.infer<typeof cateringInquirySchema>;
export type WeeklyPlanInput = z.infer<typeof weeklyPlanSchema>;

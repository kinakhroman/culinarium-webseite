/**
 * Allergen-Angaben für Social-Media-Texte. Die Angaben kommen fest aus der
 * Datenbank und werden an den fertigen Text angehängt, damit die KI sie nicht
 * umformuliert oder weglässt.
 */
type DishAllergens = { name: string; allergens: string | null };

const ASK = "Allergene bitte an der Theke erfragen.";
/** Instagram erlaubt 2200 Zeichen pro Beitragstext. */
const MAX_CAPTION = 2200;

/** Eine Zeile für den Tages-Post. */
export function dailyAllergenLine(allergens: string | null): string {
  return allergens ? `Allergene: ${allergens}` : ASK;
}

/** Block für den Wochen-Post: jedes Gericht einmal, in der Reihenfolge der Woche. */
export function weeklyAllergenBlock(dishes: DishAllergens[]): string {
  const seen = new Set<string>();
  const lines: string[] = [];
  for (const d of dishes) {
    if (seen.has(d.name)) continue;
    seen.add(d.name);
    lines.push(`• ${d.name}: ${d.allergens ?? "bitte an der Theke erfragen"}`);
  }
  return `Allergene:\n${lines.join("\n")}`;
}

/**
 * Hängt den Allergen-Text an: vor den Hashtag-Absatz am Ende, sonst ans Ende.
 * Wird der Text dadurch zu lang, kommt stattdessen der kurze Ersatz hinein.
 */
export function addAllergens(caption: string, block: string, shortFallback = ASK): string {
  const insert = (text: string) => {
    const parts = caption.trim().split(/\n\s*\n/);
    const last = parts[parts.length - 1] ?? "";
    if (parts.length > 1 && last.trim().startsWith("#")) {
      return [...parts.slice(0, -1), text, last].join("\n\n");
    }
    return `${caption.trim()}\n\n${text}`;
  };
  const full = insert(block);
  return full.length <= MAX_CAPTION ? full : insert(shortFallback);
}

export const WEEKLY_ALLERGEN_FALLBACK = "Allergene zu jedem Gericht: culinarium-berlin.de/wochenplan";

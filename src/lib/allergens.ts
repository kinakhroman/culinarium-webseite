/**
 * Allergene aus dem Namen eines Wochenmenü-Gerichts ableiten.
 *
 * Grundlage: klassische Zubereitung, so mit dem Inhaber vereinbart (23.12.2026).
 * Die Küche hält sich an diese Rezepte. Im Zweifel wird gekennzeichnet.
 * Passt keine Regel, kommt null zurück: dann bleibt das Feld leer und die Seite
 * zeigt "Bitte an der Theke erfragen". Es wird nie "keine Allergene" behauptet.
 */

const ORDER = ["Gluten (Weizen)", "Ei", "Milch", "Fisch", "Soja", "Senf", "Sellerie"] as const;
type Allergen = (typeof ORDER)[number];

const RULES: { match: RegExp; adds: Allergen[] }[] = [
  // Teigwaren und Paniertes
  { match: /nudeln|spaghetti|makkaroni/, adds: ["Gluten (Weizen)", "Ei"] },
  { match: /schnitzel/, adds: ["Gluten (Weizen)", "Ei"] },
  { match: /backteig|teigmantel/, adds: ["Gluten (Weizen)", "Ei", "Milch"] },
  { match: /klöße|klößen/, adds: ["Gluten (Weizen)", "Ei"] },
  // Hackfleisch- und Gemüsemassen (mit Semmel und Ei gebunden)
  { match: /frikadelle|bällchen/, adds: ["Gluten (Weizen)", "Ei", "Senf"] },
  { match: /bratling/, adds: ["Gluten (Weizen)", "Ei"] },
  { match: /gefüllte paprika|gefüllte.*paprika|kohlroulade|krautroulade/, adds: ["Ei"] },
  // Fleischrouladen: Senf in der Füllung, Sauce mit Mehl gebunden
  { match: /fleischroulade|rindsroulade|^rouladen|fleischröllchen|krutschenyky/, adds: ["Gluten (Weizen)", "Senf"] },
  // Milchprodukte
  { match: /sahne|rahm|weißer sauce|käse|gratin|püree|spinat/, adds: ["Milch"] },
  // Fisch
  { match: /fisch/, adds: ["Fisch"] },
  // Saucen und Gewürze
  { match: /chinesischer sauce|china-sauce/, adds: ["Gluten (Weizen)", "Soja"] },
  { match: /edamame/, adds: ["Soja"] },
  { match: /curry/, adds: ["Senf", "Sellerie"] },
  { match: /senf/, adds: ["Senf"] },
  { match: /soljanka/, adds: ["Milch", "Senf", "Sellerie"] },
  { match: /wurst/, adds: ["Senf", "Sellerie"] },
  { match: /gulasch|bolognese|kartoffelsuppe/, adds: ["Sellerie"] },
];

/** Eintrag für Gerichte, die nach üblicher Zubereitung keines der 14 Hauptallergene enthalten. */
export const NO_ALLERGENS = "Keine der 14 Hauptallergene";

/**
 * Feste Angaben für Gerichte, auf die keine Regel passt (von Roman am 23.12.2026 bestätigt).
 * Gilt nur für genau diese Namen. Neue Gerichte ohne Regel bleiben leer.
 */
const FIXED: Record<string, string> = Object.fromEntries(
  (
    [
      [NO_ALLERGENS, [
        "Gebackene Hähnchenkeulen", "Gebackene Hähnchenschenkel mit Champignons", "Hähnchen",
        "Hähnchen mit Gemüse & Kartoffeln", "Hähnchenkeulen mit Gemüse und Kartoffeln",
        "Hähnchenschenkel mit Champignons", "Hähnchenschenkel mit Gemüse & Kartoffeln",
        "Hähnchenschenkel mit Gemüse und Kartoffeln", "Hähnchenunterschenkel mit Gemüse & Kartoffeln",
        "Ofengebackene Hähnchenkeulen", "Gebackener Blumenkohl", "Gebackenes Ofengemüse",
        "Geschmorte Auberginen", "Geschmorter Kohl", "Geschmorter Kohlrabi",
        "Geschmorter Rosenkohl mit Gemüse", "Geschmorter Weißkohl", "Geschmortes Kraut",
        "Ofengebackene Kartoffelviertel mit Kartoffeln", "Ofengebackene Zucchini",
        "Ofengebackener Kohlrabi", "Ofengebackenes Gemüse", "Ofengemüse", "Ofenkartoffel-Viertel",
        "Zucchini in Tomatensauce",
      ]],
      ["Milch", ["Hähnchen mit Ananas", "Hähnchenschenkel mit Ananas & Reis"]],
      ["Sellerie", ["Chili con Carne mit Kartoffeln", "Chili con Carne mit Reis", "Chili con Carne mit Reis & Ofengemüse"]],
      ["Milch, Sellerie", ["Chili con Carne, Reis & Hähnchen mit Ananas"]],
      ["Senf, Sellerie", ["Rippchen in Tomatensauce", "Rippchen in Tomatensauce mit Kartoffeln"]],
    ] as [string, string[]][]
  ).flatMap(([value, names]) => names.map((n) => [n.toLowerCase(), value]))
);

export function deriveAllergens(dishName: string): string | null {
  const name = dishName.toLowerCase();
  const found = new Set<Allergen>();
  for (const rule of RULES) {
    if (rule.match.test(name)) rule.adds.forEach((a) => found.add(a));
  }
  if (found.size === 0) return FIXED[name.trim()] ?? null;
  return ORDER.filter((a) => found.has(a)).join(", ");
}

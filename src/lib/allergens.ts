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

export function deriveAllergens(dishName: string): string | null {
  const name = dishName.toLowerCase();
  const found = new Set<Allergen>();
  for (const rule of RULES) {
    if (rule.match.test(name)) rule.adds.forEach((a) => found.add(a));
  }
  if (found.size === 0) return null;
  return ORDER.filter((a) => found.has(a)).join(", ");
}

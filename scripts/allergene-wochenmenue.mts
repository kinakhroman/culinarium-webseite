// Trägt abgeleitete Allergene bei den Wochenmenü-Gerichten ein (Regeln: src/lib/allergens.ts).
// Aufruf: npx tsx scripts/allergene-wochenmenue.mts [--dry]   (liest MENU_API_KEY aus .env)
// Schickt immer alle Kennzeichen mit, weil PUT /api/menu/[id] weggelassene zurücksetzt.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
const { deriveAllergens } = await import(pathToFileURL(join(process.cwd(), "src", "lib", "allergens.ts")).href);
const BASE = "https://culinarium-berlin.de";
const dry = process.argv.includes("--dry");
const env = fs.readFileSync(".env", "utf8").split(/\r?\n/).find((l) => l.startsWith("MENU_API_KEY="))!;
const key = env.slice(env.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
const menu: any[] = await (await fetch(`${BASE}/api/menu`)).json();
const woche = menu.filter((i) => i.category?.slug === "wochenmenue");
const plan = woche.map((i) => ({ item: i, allergens: deriveAllergens(i.name) as string | null }));
const ohne = plan.filter((p) => !p.allergens);
console.log(`Wochenmenü-Gerichte: ${woche.length}, mit Ableitung: ${plan.length - ohne.length}, ohne Regel: ${ohne.length}`);
if (dry) {
  const groups = new Map<string, string[]>();
  for (const p of plan) { const k = p.allergens ?? "(ohne Regel, bleibt leer)"; groups.set(k, [...(groups.get(k) ?? []), p.item.name]); }
  for (const [k, names] of [...groups].sort((a, b) => b[1].length - a[1].length)) console.log(`\n== ${k} (${names.length})\n${names.sort().join("\n")}`);
  process.exit(0);
}
let ok = 0;
for (const p of plan.filter((p) => p.allergens && p.allergens !== p.item.allergens)) {
  const i = p.item;
  const res = await fetch(`${BASE}/api/menu/${i.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", "x-api-key": key },
    body: JSON.stringify({ isAvailable: i.isAvailable, isVegetarian: i.isVegetarian, isVegan: i.isVegan, isGlutenFree: i.isGlutenFree, allergens: p.allergens }),
  });
  if (res.ok) ok++; else console.log("FEHLER", res.status, i.slug);
}
console.log(`eingetragen: ${ok}`);

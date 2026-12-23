// Trägt Allergene und Ernährungs-Kennzeichen der festen Speisekarte ein (Stand 23.12.2026).
// Grundlage: klassische Zubereitung, so mit dem Inhaber vereinbart. Die Küche hält sich an diese Rezepte.
// Aufruf: node scripts/allergene-eintragen.mjs [--dry] [--stand=datei.json]   (liest MENU_API_KEY aus .env)
// ACHTUNG: PUT /api/menu/[id] setzt weggelassene Kennzeichen auf ihre Standardwerte zurück.
// Deshalb schickt das Skript immer alle vier Kennzeichen mit: den bisherigen Stand, überschrieben
// durch die Liste unten. --stand=datei.json nimmt den bisherigen Stand aus einer gespeicherten
// Antwort von /api/menu statt von der Live-Seite.
import fs from "node:fs";
const BASE = "https://culinarium-berlin.de";
const KEINE = "Keine kennzeichnungspflichtigen Allergene";
const D = {
  "tomatensuppe": { allergens: "Gluten (Weizen), Milch, Sellerie", isVegan: false, isGlutenFree: false },
  "bruschetta": { allergens: "Gluten (Weizen)" },
  "tagessuppe": { allergens: "Wechselt täglich, bitte an der Theke erfragen", isVegetarian: false, isVegan: false, isGlutenFree: false },
  "wiener-schnitzel": { allergens: "Gluten (Weizen), Ei, Senf" },
  "haehnchen-curry": { allergens: "Milch, Senf, Sellerie" },
  "gemuese-curry": { allergens: "Senf, Sellerie" },
  "lachs-vom-grill": { allergens: "Fisch, Milch" },
  "rindergulasch": { allergens: "Gluten (Weizen), Ei, Sellerie" },
  "veggie-bowl": { allergens: "Sesam" },
  "currywurst-mit-pommes": { allergens: "Senf, Sellerie" },
  "koenigsberger-klopse": { allergens: "Gluten (Weizen), Ei, Milch, Fisch, Senf" },
  "rinderroulade-mit-rotkohl-und-kloessen": { allergens: "Gluten (Weizen), Ei, Senf, Sellerie, Sulfite" },
  "frikadellen-mit-kartoffelsalat": { allergens: "Gluten (Weizen), Ei, Senf" },
  "bratwurst-mit-sauerkraut": { allergens: "Milch, Senf, Sellerie" },
  "kartoffelpueree": { allergens: "Milch" },
  "pommes-frites": { allergens: "Ohne Sauce keine, mit Mayo: Ei, Senf", isVegan: false },
  "basmatireis": { allergens: KEINE },
  "kartoffelsalat": { allergens: "Ei, Senf" },
  "gemischter-salat": { allergens: "Senf" },
  "caesar-salad": { allergens: "Gluten (Weizen), Milch, Ei, Fisch, Senf", isVegetarian: false },
  "griechischer-salat": { allergens: "Milch" },
  "tiramisu": { allergens: "Gluten (Weizen), Milch, Ei" },
  "panna-cotta": { allergens: "Milch", isVegetarian: false },
  "apfelstrudel": { allergens: "Gluten (Weizen), Milch, Ei" },
  "rote-gruetze-mit-vanillesauce": { allergens: "Milch, Ei" },
  "mineralwasser": { allergens: KEINE },
  "apfelschorle": { allergens: KEINE },
  "kaffee": { allergens: KEINE },
  "hausgemachte-limonade": { allergens: KEINE },
};
const dry = process.argv.includes("--dry");
const env = fs.readFileSync(".env", "utf8").split(/\r?\n/).find((l) => l.startsWith("MENU_API_KEY="));
const key = env.slice(env.indexOf("=") + 1).trim().replace(/^["']|["']$/g, "");
const menu = await (await fetch(`${BASE}/api/menu`)).json();
const karte = menu.filter((i) => i.category?.slug !== "wochenmenue");
const fehlend = karte.filter((i) => !D[i.slug]).map((i) => i.slug);
const unbekannt = Object.keys(D).filter((s) => !karte.some((i) => i.slug === s));
console.log(`Gerichte der Karte: ${karte.length}, in der Liste: ${Object.keys(D).length}, ohne Eintrag: [${fehlend}], nicht gefunden: [${unbekannt}]`);
if (fehlend.length || unbekannt.length) process.exit(1);
if (dry) process.exit(0);
const standArg = process.argv.find((x) => x.startsWith("--stand="));
const stand = standArg ? JSON.parse(fs.readFileSync(standArg.slice(8), "utf8")) : menu;
const alt = (item) => stand.find((i) => i.id === item.id) ?? item;
let ok = 0;
for (const item of karte) {
  const res = await fetch(`${BASE}/api/menu/${item.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", "x-api-key": key },
    body: JSON.stringify({
      isAvailable: alt(item).isAvailable,
      isVegetarian: alt(item).isVegetarian,
      isVegan: alt(item).isVegan,
      isGlutenFree: alt(item).isGlutenFree,
      ...D[item.slug],
    }),
  });
  if (res.ok) ok++;
  else console.log("FEHLER", res.status, item.slug, (await res.text()).slice(0, 120));
}
console.log(`eingetragen: ${ok} von ${karte.length}`);

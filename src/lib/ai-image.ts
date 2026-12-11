/**
 * Server-seitige Food-Foto-Generierung. Speichert nach
 * public/images/menu/{slug}.png, damit menuImage() das Foto automatisch findet.
 *
 * Anbieter-Kette (seit 09.10.2026): erst Gemini, bei Fehler automatisch OpenAI.
 * Anlass: Das Gemini-Guthaben war aufgebraucht (HTTP 402), und die Woche
 * 12.10. bekam kein einziges Foto. Mit zwei Anbietern bleibt keine Woche mehr
 * leer, solange einer von beiden funktioniert.
 *
 *  - GEMINI_API_KEY  → gemini-2.5-flash-image
 *  - OPENAI_API_KEY  → Modell-Kette OPENAI_MODELS (neuestes zuerst; bei
 *                      abgeschaltetem/nicht freigeschaltetem Modell automatisch
 *                      das nächste). Wunschmodell per OPENAI_IMAGE_MODEL.
 *
 * Best-effort: Fehler werfen nicht, sondern geben ok:false mit Grund zurück.
 */
import { writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

/**
 * Bildstil seit 11.12.2026: wie ein Handyfoto aus der Kantine statt Studio-Optik
 * (dunkles Holz, Rustikalteller und Inszenierung wirkten nach KI). Weißer
 * Kantinenteller, grauer Tisch, Tageslicht, ehrliche Portion.
 */
function dishPrompt(dishNameGerman: string): string {
  return (
    `Unstaged documentary photograph of a real German canteen lunch: the dish "${dishNameGerman}" ` +
    "exactly as named, nothing added, served on a plain white porcelain canteen plate (a soup or stew in a plain white " +
    "porcelain soup bowl on a saucer) standing on a light grey laminate table, stainless steel cutlery beside it. " +
    "Taken by a cook with a phone from a natural seated angle, soft daylight from a window on the left, neutral colours, " +
    "generous home-style portion that looks freshly cooked and appetising: roasted, baked or fried food golden brown, " +
    "sauces glossy, vegetables with colour. The whole plate visible and centred with some table around it. " +
    "No steam effects, no dark moody background, no rustic wooden board, no scattered herbs, no text, no logo."
  );
}

const GEMINI_MODEL = "gemini-2.5-flash-image";

type ProviderResult = { ok: true; image: Buffer; provider: string } | { ok: false; error: string };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Gemini: bis zu 3 Versuche bei transienten Fehlern (429/5xx/Netz). */
async function geminiImage(prompt: string): Promise<ProviderResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { ok: false, error: "GEMINI_API_KEY fehlt" };

  let res: Response | null = null;
  let lastErr = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (attempt > 1) await sleep(attempt * 5000);
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      }
    ).catch(() => null);
    if (res?.ok) break;
    const status = res?.status ?? 0;
    lastErr = `Gemini HTTP ${status}`;
    // Nur bei transienten Fehlern erneut versuchen (402 Guthaben leer = sofort weiter)
    if (res && status !== 429 && status < 500) break;
  }
  if (!res || !res.ok) {
    const t = res ? await res.text().catch(() => "") : "";
    return { ok: false, error: `${lastErr}: ${t.slice(0, 160)}` };
  }
  const data = await res.json();
  const parts: Array<{ inlineData?: { data?: string } }> =
    data?.candidates?.[0]?.content?.parts ?? [];
  const img = parts.find((p) => p.inlineData?.data);
  if (!img?.inlineData?.data) return { ok: false, error: "Gemini lieferte kein Bild" };
  return { ok: true, image: Buffer.from(img.inlineData.data, "base64"), provider: "gemini" };
}

/** Ein einzelner OpenAI-Bildaufruf mit einem bestimmten Modell. */
async function openaiCall(key: string, model: string, prompt: string) {
  // Querformat für die GPT-Bildmodelle: der Teller bleibt im breiten Fotofeld des Aushangs ganz sichtbar.
  const size = model.startsWith("dall-e") ? "1024x1024" : "1536x1024";
  const body: Record<string, unknown> = { model, prompt, n: 1, size };
  if (model.startsWith("dall-e")) {
    body.response_format = "b64_json";
    body.quality = "standard";
  } else {
    body.quality = "medium";
  }
  return fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify(body),
  }).catch(() => null);
}

/**
 * OpenAI-Bildmodelle, neuestes zuerst. OpenAI schaltet Modelle ab, ohne dass
 * sie aus der Modell-Liste verschwinden (Ende Okt. 2026: gpt-image-1 lieferte
 * „model does not exist", Woche 02.11. bekam 3 Fotos nicht). Deshalb wird
 * bei jedem Modell-/Parameterfehler einfach das nächste probiert.
 */
const OPENAI_MODELS = [
  "gpt-image-2",
  "gpt-image-1.5",
  "chatgpt-image-latest",
  "gpt-image-1-mini",
  "gpt-image-1",
  "dall-e-3",
];

/** OpenAI: Modell-Kette (OPENAI_IMAGE_MODEL zuerst, falls gesetzt). */
async function openaiImage(prompt: string): Promise<ProviderResult> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return { ok: false, error: "OPENAI_API_KEY fehlt" };

  const preferred = process.env.OPENAI_IMAGE_MODEL?.trim();
  const models = preferred ? [preferred, ...OPENAI_MODELS.filter((m) => m !== preferred)] : OPENAI_MODELS;

  const errors: string[] = [];
  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      if (attempt > 1) await sleep(5000);
      const res = await openaiCall(key, model, prompt);
      const status = res?.status ?? 0;
      if (res?.ok) {
        const data = await res.json();
        const b64: string | undefined = data?.data?.[0]?.b64_json;
        if (b64) return { ok: true, image: Buffer.from(b64, "base64"), provider: `openai:${model}` };
        errors.push(`${model}: kein Bild`);
        break;
      }
      const t = res ? await res.text().catch(() => "") : "";
      const err = `${model} HTTP ${status}: ${t.replace(/\s+/g, " ").slice(0, 120)}`;
      // Schlüssel ungültig oder Guthaben leer → andere Modelle helfen nicht
      if (status === 401 || /insufficient_quota|billing/i.test(t)) {
        return { ok: false, error: `OpenAI ${err}` };
      }
      // 429/5xx/Netzfehler: dasselbe Modell nochmal versuchen
      if (!res || status === 429 || status >= 500) {
        if (attempt === 2) errors.push(err);
        continue;
      }
      // Sonstige 4xx (Modell abgeschaltet, nicht freigeschaltet, Parameter) → nächstes Modell
      errors.push(err);
      break;
    }
  }
  return { ok: false, error: `OpenAI: ${errors.join(" | ")}` };
}

/** Rohbild auf ~1280px JPEG verkleinern (Dateiname bleibt .png wie bei allen Menü-Fotos). */
async function saveCompact(file: string, raw: Buffer) {
  try {
    const sharp = (await import("sharp")).default;
    // libvips-Cache aus und nur 1 Thread: Der Prozess soll nach der
    // Generierung nicht mit Bildspeicher vollhängen (danach schlug
    // ImageResponse/satori für Poster & Story fehl – siehe self-restart.ts).
    sharp.cache(false);
    sharp.concurrency(1);
    const jpeg = await sharp(raw)
      .resize({ width: 1280, withoutEnlargement: true })
      .jpeg({ quality: 85, progressive: true, mozjpeg: true })
      .toBuffer();
    writeFileSync(file, jpeg);
  } catch {
    // Fallback: sharp nicht verfügbar → Rohbild speichern (besser als nichts)
    writeFileSync(file, raw);
  }
}

/** Generiert ein Foto für ein Gericht, falls noch keins existiert. */
export async function generateDishPhoto(
  slug: string,
  dishNameGerman: string
): Promise<{ ok: boolean; skipped?: boolean; error?: string; provider?: string }> {
  const dir = join(process.cwd(), "public", "images", "menu");
  const file = join(dir, `${slug}.png`);
  if (existsSync(file)) return { ok: true, skipped: true };

  if (!process.env.GEMINI_API_KEY && !process.env.OPENAI_API_KEY?.trim()) {
    return { ok: false, error: "Kein Bild-Anbieter konfiguriert (GEMINI_API_KEY / OPENAI_API_KEY)" };
  }

  const prompt = dishPrompt(dishNameGerman);
  const errors: string[] = [];

  try {
    for (const provider of [geminiImage, openaiImage]) {
      const r = await provider(prompt);
      if (r.ok) {
        if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
        await saveCompact(file, r.image);
        if (errors.length) console.warn(`[ai-image] ${slug}: Ersatz-Anbieter ${r.provider} genutzt –`, errors.join(" | "));
        return { ok: true, provider: r.provider };
      }
      // Fehlender Schlüssel ist kein echter Fehler, nur „Anbieter nicht eingerichtet"
      if (!r.error.endsWith("fehlt")) errors.push(r.error);
    }
    return { ok: false, error: errors.join(" | ") || "Kein Anbieter lieferte ein Bild" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Fehler" };
  }
}

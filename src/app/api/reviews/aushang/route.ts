import QRCode from "qrcode";
import { SITE_URL } from "@/lib/seo";

/**
 * GET /api/reviews/aushang – Aushang (A4 oder A5) mit QR-Code zur Bewertungsseite.
 * Eigenständige Druckseite ohne Admin-Rahmen. Enthält nichts Vertrauliches.
 */
export async function GET() {
  const target = `${SITE_URL}/bewerten`;
  const qr = await QRCode.toString(target, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 0,
    color: { dark: "#1f1a17", light: "#ffffff" },
  });

  const html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Aushang Bewertung | Culinarium am Biesenhorst</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; }
  html, body { height: 100%; }
  body { font-family: Georgia, "Times New Roman", serif; color: #1f1a17; background: #e9e4dc; }
  .bar { font-family: system-ui, sans-serif; text-align: center; padding: 16px; }
  .bar button { font: inherit; font-size: 16px; padding: 12px 28px; border: 0; border-radius: 999px; background: #a3301c; color: #fff; cursor: pointer; }
  .sheet { width: 210mm; height: 297mm; margin: 0 auto 24px; background: #fff; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 24mm 20mm 20mm; text-align: center; }
  .logo { width: 34mm; height: 34mm; }
  h1 { font-size: 23mm; line-height: 1.02; font-weight: 400; letter-spacing: -0.01em; }
  .lead { font-family: system-ui, sans-serif; font-size: 7mm; line-height: 1.35; color: #4a433d; max-width: 150mm; }
  .qr { width: 92mm; height: 92mm; }
  .qr svg { width: 100%; height: 100%; display: block; }
  .steps { font-family: system-ui, sans-serif; font-size: 5.5mm; line-height: 1.5; color: #1f1a17; }
  .url { font-family: system-ui, sans-serif; font-size: 5mm; color: #4a433d; }
  .name { font-size: 6mm; }
  @media print {
    body { background: #fff; }
    .bar { display: none; }
    .sheet { margin: 0; }
  }
</style>
</head>
<body>
<div class="bar"><button onclick="window.print()">Drucken</button></div>
<div class="sheet">
  <img class="logo" src="/images/logo-emblem.png" alt="">
  <div>
    <h1>Wie hat es geschmeckt?</h1>
    <p class="lead" style="margin: 7mm auto 0">Sagen Sie es uns in einer Minute. Ihre Bewertung hilft anderen Gästen und unserer Küche.</p>
  </div>
  <div class="qr">${qr}</div>
  <div>
    <p class="steps">Handykamera auf den Code halten, Sterne antippen, absenden.</p>
    <p class="url" style="margin-top: 3mm">Oder im Browser: culinarium-berlin.de/bewerten</p>
  </div>
  <p class="name">Culinarium am Biesenhorst</p>
</div>
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

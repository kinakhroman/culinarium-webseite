/**
 * Schließtage außerhalb der normalen Zeiten (Mo–Fr 6–14 Uhr).
 * Alle Daten als "YYYY-MM-DD" in Berliner Zeit. Für die nächste Schließung nur
 * CLOSED_DAYS und NOTICES austauschen: Hinweisleiste, Status auf der Startseite,
 * Bestell-Sperre und die Angaben für Google lesen alle von hier.
 */
export const CLOSED_DAYS = ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"];

/** Hinweis je Zeitraum, `until` ist der letzte Tag, an dem der Text erscheint. */
const NOTICES = [
  {
    from: "2026-12-24",
    until: "2026-12-27",
    text: "Am 24. und 25. Dezember sowie am 31. Dezember und 1. Januar haben wir geschlossen. Vom 28. bis 30. Dezember sind wir von 6 bis 14 Uhr da.",
  },
  {
    from: "2026-12-28",
    until: "2026-12-30",
    text: "Am 31. Dezember und 1. Januar haben wir geschlossen. Ab Montag, 4. Januar, sind wir wieder da.",
  },
  {
    from: "2026-12-31",
    until: "2027-01-03",
    text: "Wir haben über Neujahr geschlossen. Ab Montag, 4. Januar, sind wir wieder von 6 bis 14 Uhr da.",
  },
];

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Jetzt in Berliner Zeit – der Server läuft nicht zwingend in dieser Zeitzone. */
export function berlinNow(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
}

export function isClosedDay(now: Date): boolean {
  return CLOSED_DAYS.includes(iso(now));
}

export function closureNotice(now: Date): string | null {
  const today = iso(now);
  return NOTICES.find((n) => today >= n.from && today <= n.until)?.text ?? null;
}

function isOpenDay(d: Date): boolean {
  return d.getDay() >= 1 && d.getDay() <= 5 && !isClosedDay(d);
}

/** Kurzer Status für die Startseite, z. B. „Heute bis 14 Uhr geöffnet“. */
export function openStatus(now: Date): { open: boolean; text: string } {
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (isOpenDay(now)) {
    if (minutes < 360) return { open: false, text: "Öffnet heute um 6 Uhr" };
    if (minutes < 840) return { open: true, text: "Heute bis 14 Uhr geöffnet" };
  }
  const next = new Date(now);
  let days = 0;
  do {
    next.setDate(next.getDate() + 1);
    days++;
  } while (!isOpenDay(next) && days < 60);
  if (days === 1) return { open: false, text: "Öffnet morgen um 6 Uhr" };
  const weekday = next.toLocaleDateString("de-DE", { weekday: "long" });
  if (days <= 3) return { open: false, text: `Öffnet ${weekday} um 6 Uhr` };
  return { open: false, text: `Öffnet ${weekday}, ${next.getDate()}.${next.getMonth() + 1}., um 6 Uhr` };
}

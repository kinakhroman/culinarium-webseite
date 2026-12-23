import type { Metadata } from "next";

// Die Bestellseite selbst ist eine Client-Seite und kann keinen Titel setzen.
export const metadata: Metadata = {
  title: "Mittagessen online bestellen: Abholung oder Lieferung",
  description:
    "Mittagessen im Culinarium am Biesenhorst online bestellen: Gericht wählen, Uhrzeit festlegen, in der Kantine in Berlin-Karlshorst abholen oder liefern lassen. Auch ohne Kundenkonto.",
};

export default function BestellenLayout({ children }: { children: React.ReactNode }) {
  return children;
}

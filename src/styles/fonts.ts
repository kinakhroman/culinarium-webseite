import { Hanken_Grotesk, Fraunces } from "next/font/google";

// Textschrift: schlichte Grotesk. Überschriften: Fraunces (Serife, Gewicht 400/500).
// Die Variablennamen bleiben --font-sans / --font-heading, damit alle Seiten sie erben.
export const inter = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const playfair = Fraunces({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

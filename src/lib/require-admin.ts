import { redirect } from "next/navigation";
import { auth } from "../../auth";

/**
 * Zugriffsschutz für Admin-Seiten, die Daten auf dem Server laden.
 *
 * Muss in JEDER solchen Seite vor der ersten Datenbankabfrage stehen. Das
 * Admin-Layout blendet den Inhalt nur im Browser aus: Ohne diese Prüfung stehen
 * die Daten trotzdem im ausgelieferten HTML (gefunden am 30.12.2026, betraf
 * unter anderem die Adressen im Verteiler).
 */
export async function requireAdmin(path: string): Promise<void> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    redirect(`/login?callbackUrl=${encodeURIComponent(path)}`);
  }
}

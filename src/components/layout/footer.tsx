import Link from "next/link";
import { SOCIAL_LINKS } from "@/lib/constants";

const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Culinarium+am+Biesenhorst%2C+Am+alten+Flugplatz+100%2C+10318+Berlin";

const LINKS = [
  { href: "/wochenplan", label: "Wochenplan" },
  { href: "/tagesangebot", label: "Tagesangebot" },
  { href: "/speisekarte", label: "Speisekarte" },
  { href: "/bestellen", label: "Online bestellen" },
  { href: "/baustellen-catering", label: "Baustellen-Catering" },
  { href: "/baustellen-catering/imbisswagen", label: "Imbisswagen" },
  { href: "/mittagessen-fuer-firmen", label: "Mittagessen für Firmen" },
  { href: "/ueber-uns", label: "Über uns" },
  { href: "/bewertungen", label: "Bewertungen" },
  { href: "/kontakt", label: "Kontakt" },
];

export function Footer() {
  return (
    <footer className="bg-neutral-900 text-neutral-300">
      <div className="c-wrap py-16 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-12">
          <div className="lg:col-span-6">
            <p className="text-sm text-neutral-300 mb-3">Hier kochen wir</p>
            <a
              href={MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-heading text-[28px] md:text-[32px] leading-tight text-white inline-block"
            >
              <span className="c-link">Am alten Flugplatz 100</span>
              <br />
              <span className="c-link">10318 Berlin</span>
            </a>
            <p className="mt-5 text-base text-neutral-300 max-w-md">
              Kantine am Biesenhorst in Karlshorst. Montag bis Freitag von 6 bis 14 Uhr geöffnet.
            </p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-sm text-neutral-300 mb-4 font-sans font-normal tracking-normal">Seiten</h2>
            <ul className="space-y-1 text-base">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-block py-1.5 text-neutral-200 hover:text-white">
                    <span className="c-link">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-sm text-neutral-300 mb-4 font-sans font-normal tracking-normal">Kontakt</h2>
            <ul className="space-y-1 text-base">
              <li>
                <a href="tel:+493056553364" className="inline-block py-1.5 text-neutral-200 hover:text-white">
                  <span className="c-link">030 56553364</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@culinarium-berlin.de"
                  className="inline-block py-1.5 text-neutral-200 hover:text-white"
                >
                  <span className="c-link">info@culinarium-berlin.de</span>
                </a>
              </li>
              <li>
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-1.5 text-neutral-200 hover:text-white"
                >
                  <span className="c-link">Instagram</span>
                </a>
              </li>
              <li>
                <a
                  href={SOCIAL_LINKS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-1.5 text-neutral-200 hover:text-white"
                >
                  <span className="c-link">Facebook</span>
                </a>
              </li>
            </ul>
            <dl className="mt-6 text-base tabular-nums">
              <div className="flex justify-between gap-6 py-2 border-t border-white/15">
                <dt className="text-neutral-200">Mo bis Fr</dt>
                <dd className="text-white">06:00 – 14:00</dd>
              </div>
              <div className="flex justify-between gap-6 py-2 border-t border-white/15">
                <dt className="text-neutral-200">Sa und So</dt>
                <dd className="text-neutral-300">geschlossen</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/15 flex flex-col sm:flex-row justify-between gap-3 text-sm text-neutral-300">
          <p>&copy; {new Date().getFullYear()} Culinarium am Biesenhorst</p>
          <div className="flex gap-6">
            <Link href="/impressum" className="py-1 hover:text-white">
              <span className="c-link">Impressum</span>
            </Link>
            <Link href="/datenschutz" className="py-1 hover:text-white">
              <span className="c-link">Datenschutz</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

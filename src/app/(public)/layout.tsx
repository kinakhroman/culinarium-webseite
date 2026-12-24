import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ClosureNotice } from "@/components/closure-notice";
import { MobileOrderBar } from "@/components/mobile-order-bar";

// Der Hinweis zu Schließtagen hängt vom heutigen Datum ab, darf also nicht beim Build einfrieren.
export const dynamic = "force-dynamic";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ClosureNotice />
      <Header />
      <main id="inhalt" className="min-h-screen">{children}</main>
      <Footer />
      <div className="lg:hidden h-20" aria-hidden />
      <MobileOrderBar />
    </>
  );
}

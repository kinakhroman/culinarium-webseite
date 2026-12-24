import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ClosureNotice } from "@/components/closure-notice";

// Der Hinweis zu Schließtagen hängt vom heutigen Datum ab, darf also nicht beim Build einfrieren.
export const dynamic = "force-dynamic";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ClosureNotice />
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </>
  );
}

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { MobileOrderBar } from "@/components/mobile-order-bar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main id="inhalt" className="min-h-screen">{children}</main>
      <Footer />
      <div className="lg:hidden h-20" aria-hidden />
      <MobileOrderBar />
    </>
  );
}

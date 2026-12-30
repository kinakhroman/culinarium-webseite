import type { Metadata } from "next";
import { NewsletterConfirm } from "@/components/features/newsletter-confirm";

export const metadata: Metadata = {
  title: "Anmeldung bestätigen",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function NewsletterBestaetigenPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string | string[] }>;
}) {
  const { t } = await searchParams;
  return (
    <div className="c-wrap py-12 md:py-16">
      <div className="max-w-xl">
        <NewsletterConfirm token={typeof t === "string" ? t : ""} />
      </div>
    </div>
  );
}

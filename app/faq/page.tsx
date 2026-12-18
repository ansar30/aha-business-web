import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { InfoPage } from "@/components/layout/info-page";
import { FaqList } from "@/components/layout/faq-list";
import { getSiteContent } from "@/lib/sanity/content";

export const metadata: Metadata = pageMetadata(
  "/faq/",
  "Frequently asked questions",
  "Answers about home service enquiries, coverage and pricing.",
);
export default async function FaqPage() {
  const { faqs: generalFaqs } = await getSiteContent();
  return (
    <InfoPage
      title="Frequently asked questions"
      description="Useful information before you request a home service."
    >
      <div className="reading-width">
        <FaqList items={generalFaqs} />
      </div>
    </InfoPage>
  );
}

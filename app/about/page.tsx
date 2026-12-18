import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { InfoPage } from "@/components/layout/info-page";
import { ContactActions } from "@/components/layout/contact-actions";
import { getSiteContent } from "@/lib/sanity/content";

export const metadata: Metadata = pageMetadata(
  "/about/",
  "About",
  "Learn about the Chennai home services enquiry process.",
);
export default async function AboutPage() {
  const { settings } = await getSiteContent();
  return (
    <InfoPage
      title={`About ${settings.shortName}`}
      description="A place to explore home repair services and discuss the work your home needs."
    >
      <div className="reading-width content-copy">
        <h2 className="section-title">Home services in Chennai</h2>
        <p>
          Explore electrical, air conditioning, plumbing and general maintenance
          enquiries. Describe the issue and your locality so the business can
          discuss scope and availability with you.
        </p>
        <div style={{ marginTop: 22 }}>
          <ContactActions />
        </div>
      </div>
    </InfoPage>
  );
}

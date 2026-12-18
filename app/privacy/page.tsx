import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { InfoPage } from "@/components/layout/info-page";
import { ContactActions } from "@/components/layout/contact-actions";
import { getSiteContent } from "@/lib/sanity/content";

export const metadata: Metadata = pageMetadata(
  "/privacy/",
  "Privacy policy",
  "How information submitted through this website is used.",
  true,
);
export default async function Page() {
  const { legal } = await getSiteContent();
  return (
    <InfoPage
      title="Privacy policy"
      description="How information submitted through this website is used."
    >
      <div className="reading-width content-copy">
        {(
          legal.privacy ||
          "Enquiry details are used to respond to your request and discuss the work. Contact the business to request access or deletion. This draft requires owner approval before launch."
        )
          .split(/\n\s*\n/)
          .map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        <div style={{ marginTop: 22 }}>
          <ContactActions />
        </div>
      </div>
    </InfoPage>
  );
}

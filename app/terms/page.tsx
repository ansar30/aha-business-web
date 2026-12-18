import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { InfoPage } from "@/components/layout/info-page";
import { ContactActions } from "@/components/layout/contact-actions";
import { getSiteContent } from "@/lib/sanity/content";

export const metadata: Metadata = pageMetadata(
  "/terms/",
  "Terms and conditions",
  "Information about using this home services enquiry website.",
  true,
);
export default async function Page() {
  const { legal } = await getSiteContent();
  return (
    <InfoPage
      title="Terms and conditions"
      description="Information about using this home services enquiry website."
    >
      <div className="reading-width content-copy">
        {(
          legal.terms ||
          "Submitting an enquiry requests a callback. Availability, scope and pricing are discussed before work begins. This draft requires owner approval before launch."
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

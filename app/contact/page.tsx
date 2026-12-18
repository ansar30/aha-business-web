import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { InfoPage } from "@/components/layout/info-page";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { ContactActions } from "@/components/layout/contact-actions";
import { getSiteContent } from "@/lib/sanity/content";

export const metadata: Metadata = pageMetadata(
  "/contact/",
  "Request a service",
  "Share your home repair requirements and request a callback.",
);
export default async function ContactPage() {
  const { services } = await getSiteContent();
  return (
    <InfoPage
      title="Request a service"
      description="Tell us about the work you need and your locality. The business will contact you to discuss availability."
    >
      <div className="contact-layout">
        <EnquiryForm
          services={services.map(({ slug, title }) => ({ slug, title }))}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""}
        />
        <aside>
          <h2 className="section-title">What happens next</h2>
          <p className="content-copy">
            The business will contact you to discuss the issue, availability and
            the scope of work.
          </p>
          <div style={{ marginTop: 20 }}>
            <ContactActions directOnly />
          </div>
        </aside>
      </div>
    </InfoPage>
  );
}

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { InfoPage } from "@/components/layout/info-page";
import { ContactActions } from "@/components/layout/contact-actions";
import { getSiteContent } from "@/lib/sanity/content";

export const metadata: Metadata = pageMetadata(
  "/pricing/",
  "Pricing information",
  "Understand how home service pricing is discussed.",
);
export default async function PricingPage() {
  const { prices } = await getSiteContent();
  return (
    <InfoPage
      title="Pricing information"
      description="Pricing depends on inspection, materials and the scope of work."
    >
      <div className="reading-width content-copy">
        {prices.length ? (
          prices.map((p) => (
            <article className="feature-item" key={p.title}>
              <div>
                <h2>{p.title}</h2>
                <p>
                  {p.priceType === "starting" ? "From " : "Fixed price "}
                  {new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: "INR",
                    maximumFractionDigits: 0,
                  }).format(p.amount)}
                </p>
                <p>{p.description}</p>
              </div>
            </article>
          ))
        ) : (
          <p>
            No indicative prices have been published yet. Ask for an estimate
            when you enquire.
          </p>
        )}
        <div style={{ marginTop: 20 }}>
          <ContactActions />
        </div>
      </div>
    </InfoPage>
  );
}

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { InfoPage } from "@/components/layout/info-page";
import { getSiteContent } from "@/lib/sanity/content";

export const metadata: Metadata = pageMetadata(
  "/reviews/",
  "Customer reviews",
  "Read customer feedback approved for publication.",
);
export default async function ReviewsPage() {
  const { reviews } = await getSiteContent();
  return (
    <InfoPage
      title="Customer reviews"
      description="Feedback from customers who have approved their reviews for publication."
    >
      {reviews.length ? (
        <div className="feature-list">
          {reviews.map((r, i) => (
            <figure className="feature-item" key={i}>
              <div>
                <blockquote>{r.quote}</blockquote>
                <figcaption>{r.displayName}</figcaption>
              </div>
            </figure>
          ))}
        </div>
      ) : (
        <p className="content-copy">
          Customer reviews will appear here once approved for publication.
        </p>
      )}
    </InfoPage>
  );
}

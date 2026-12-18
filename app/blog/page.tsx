import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { InfoPage } from "@/components/layout/info-page";
import { getSiteContent } from "@/lib/sanity/content";

export const metadata: Metadata = pageMetadata(
  "/blog/",
  "Home care articles",
  "Practical information about home maintenance and repairs.",
);
export default async function BlogPage() {
  const { posts } = await getSiteContent();
  return (
    <InfoPage
      title="Home care articles"
      description="Practical information about home maintenance and repairs."
    >
      {posts.length ? (
        <div className="feature-list">
          {posts.map((p) => (
            <article className="feature-item" key={p.slug}>
              <div>
                <h2>
                  <Link className="text-link" href={`/blog/${p.slug}/`}>
                    {p.title}
                  </Link>
                </h2>
                <p>{p.description}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="content-copy">
          Articles will appear here when published.
        </p>
      )}
    </InfoPage>
  );
}

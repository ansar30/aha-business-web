import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import { InfoPage } from "@/components/layout/info-page";
import { getSiteContent } from "@/lib/sanity/content";

export const metadata: Metadata = pageMetadata(
  "/gallery/",
  "Project gallery",
  "Browse approved photographs of home service projects.",
);
export default async function GalleryPage() {
  const { projects } = await getSiteContent();
  return (
    <InfoPage
      title="Project gallery"
      description="A collection of approved home service project photographs."
    >
      {projects.length ? (
        <div className="service-grid">
          {projects.map((p) => (
            <article key={p.title} className="service-card">
              <div className="service-image">
                <Image
                  src={p.image}
                  alt={p.alt}
                  fill
                  sizes="(max-width: 800px) 100vw, 25vw"
                />
              </div>
              <div className="service-card-body">
                <h2>{p.title}</h2>
                <p>{p.description}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="content-copy">
          Project photographs will appear here once approved for publication.
        </p>
      )}
    </InfoPage>
  );
}

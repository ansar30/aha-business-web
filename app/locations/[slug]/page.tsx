import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageIntro } from "@/components/layout/page-intro";
import { ContactActions } from "@/components/layout/contact-actions";
import { getSiteContent } from "@/lib/sanity/content";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await getSiteContent()).locations.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { locations } = await getSiteContent();
  const area = locations.find((a) => a.slug === slug);
  return area
    ? pageMetadata(
        `/locations/${slug}/`,
        `Home services in ${area.title}`,
        area.description,
        !process.env.SANITY_PROJECT_ID,
      )
    : {};
}
export default async function LocationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { services, locations, serviceLocations } = await getSiteContent();
  const area = locations.find((a) => a.slug === slug);
  if (!area) notFound();
  return (
    <main id="main">
      <PageIntro
        title={`Home services in ${area.title}`}
        description={area.description}
        parent={{ label: "Service areas", href: "/locations/" }}
      />
      <div className="shell section">
        <h2 className="section-title">Services to enquire about</h2>
        <div className="tag-links">
          {services.map((s) => (
            <Link key={s.slug} href={`/services/${s.slug}/`}>
              {s.title}
            </Link>
          ))}
        </div>
        {serviceLocations
          .filter((e) => e.location === slug)
          .map((e) => (
            <section className="detail-section" key={e.service}>
              <h2 className="section-title">
                {services.find((s) => s.slug === e.service)?.title}
              </h2>
              <p className="content-copy">{e.description}</p>
            </section>
          ))}
        <div style={{ marginTop: 24 }}>
          <ContactActions locality={area.title} />
        </div>
      </div>
    </main>
  );
}

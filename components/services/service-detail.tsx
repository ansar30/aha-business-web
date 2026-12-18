import { PageIntro } from "@/components/layout/page-intro";
import { ContactActions } from "@/components/layout/contact-actions";
import { FaqList } from "@/components/layout/faq-list";
import { ServiceCard } from "@/components/services/service-card";
import { SectionHeading } from "@/components/layout/section-heading";
import { type Service } from "@/lib/content";
import { getSiteContent } from "@/lib/sanity/content";
import Image from "next/image";
import Link from "next/link";
import { siteUrl } from "@/lib/seo";
import { StructuredData } from "@/components/seo/structured-data";

export async function ServiceDetail({ service }: { service: Service }) {
  const { services, locations } = await getSiteContent();
  const origin = siteUrl();
  return (
    <main id="main">
      {origin && (
        <StructuredData
          value={{
            "@context": "https://schema.org",
            "@type": "Service",
            name: service.title,
            description: service.description,
            url: `${origin}/services/${service.slug}/`,
            areaServed: "Chennai",
          }}
        />
      )}
      <PageIntro
        title={service.title}
        description={service.description}
        parent={{ label: "Services", href: "/services/" }}
      />
      <div className="shell section">
        <div className="split-section">
          <div>
            <h2 className="section-title">Scope of work</h2>
            <ul className="scope-list">
              {service.scope.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <ContactActions service={service.slug} />
          </div>
          <div className="detail-image">
            <Image
              src={service.image}
              alt={service.imageAlt}
              fill
              sizes="(max-width: 800px) 100vw, 50vw"
            />
          </div>
        </div>
        <div className="detail-section split-section">
          <h2 className="section-title">Service questions</h2>
          <FaqList items={service.faqs} />
        </div>
        <div className="detail-section">
          <h2 className="section-title">Check your locality</h2>
          <div className="tag-links">
            {locations.map((area) => (
              <Link key={area.slug} href={`/locations/${area.slug}/`}>
                {area.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <section className="section soft-section">
        <div className="shell">
          <SectionHeading eyebrow="Explore more" title="Other services" />
          <div className="service-grid">
            {services
              .filter((s) => s.slug !== service.slug)
              .map((s, i) => (
                <ServiceCard key={s.slug} service={s} index={i} />
              ))}
          </div>
        </div>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { InfoPage } from "@/components/layout/info-page";
import { ServiceCard } from "@/components/services/service-card";
import { getSiteContent } from "@/lib/sanity/content";

export const metadata: Metadata = pageMetadata(
  "/services/",
  "Home services",
  "Explore electrical, AC, plumbing and home maintenance services in Chennai.",
);

export default async function ServicesPage() {
  const { services } = await getSiteContent();
  return (
    <InfoPage
      title="Home services"
      description="Explore the services available to enquire about for your home."
    >
      <div className="service-grid">
        {services.map((service, index) => (
          <ServiceCard key={service.slug} service={service} index={index} />
        ))}
      </div>
    </InfoPage>
  );
}

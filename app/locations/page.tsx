import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { InfoPage } from "@/components/layout/info-page";
import { getSiteContent } from "@/lib/sanity/content";

export const metadata: Metadata = pageMetadata(
  "/locations/",
  "Service areas",
  "Explore Chennai localities and ask about service coverage.",
);
export default async function LocationsPage() {
  const { locations } = await getSiteContent();
  return (
    <InfoPage
      title="Service areas"
      description="Find your locality and request confirmation of coverage before arranging work."
    >
      <div className="area-links">
        {locations.map((area) => (
          <Link key={area.slug} href={`/locations/${area.slug}/`}>
            <MapPin size={18} />
            {area.title}
            <ArrowRight size={17} />
          </Link>
        ))}
      </div>
    </InfoPage>
  );
}

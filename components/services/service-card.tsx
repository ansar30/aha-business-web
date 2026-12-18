import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Service } from "@/lib/content";

export function ServiceCard({
  service,
  index,
}: {
  service: Service;
  index: number;
}) {
  return (
    <Link href={`/services/${service.slug}/`} className="service-card">
      <div className="service-image">
        <Image
          src={service.image}
          alt={service.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 25vw"
        />
        <span className="image-index">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <div className="service-card-body">
        <div className="card-title">
          <h3>{service.title}</h3>
          <ArrowUpRight size={20} aria-hidden="true" />
        </div>
        <p>{service.summary}</p>
      </div>
    </Link>
  );
}

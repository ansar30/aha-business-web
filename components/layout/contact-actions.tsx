import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { phoneHref, whatsappHref } from "@/lib/content";
import { getSiteContent } from "@/lib/sanity/content";
import { TrackedContactLink } from "@/components/layout/tracked-contact-link";

export async function ContactActions({
  service,
  locality,
  directOnly = false,
}: {
  service?: string;
  locality?: string;
  directOnly?: boolean;
}) {
  const { settings: business } = await getSiteContent();
  const phone = phoneHref(business.phone);
  const whatsapp = whatsappHref(
    business.whatsapp,
    `Hello, I would like to enquire about ${service || "a home service"}${locality ? ` in ${locality}` : ""}.`,
  );
  const query = new URLSearchParams();
  if (service) query.set("service", service);
  if (locality) query.set("locality", locality);
  return (
    <div className="action-row">
      {!directOnly && (
        <Link
          className="button button-primary"
          href={`/contact/${query.size ? `?${query}` : ""}`}
        >
          Request a service <ArrowUpRight size={18} />
        </Link>
      )}
      {phone && (
        <TrackedContactLink
          href={phone}
          kind="phone_click"
          service={service}
          locality={locality}
        />
      )}
      {whatsapp && (
        <TrackedContactLink
          href={whatsapp}
          kind="whatsapp_click"
          service={service}
          locality={locality}
        />
      )}
    </div>
  );
}

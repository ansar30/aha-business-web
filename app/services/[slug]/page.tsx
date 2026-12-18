import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSiteContent } from "@/lib/sanity/content";
import { ServiceDetail } from "@/components/services/service-detail";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await getSiteContent()).services.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { services } = await getSiteContent();
  const service = services.find((s) => s.slug === slug);
  return service
    ? pageMetadata(`/services/${slug}/`, service.title, service.description)
    : {};
}
export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { services } = await getSiteContent();
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();
  return <ServiceDetail service={service} />;
}

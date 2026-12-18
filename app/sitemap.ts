import type { MetadataRoute } from "next";
import { getSiteContent } from "@/lib/sanity/content";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteUrl();
  if (!origin) return [];
  const content = await getSiteContent();
  const paths = [
    "/",
    "/about/",
    "/services/",
    "/locations/",
    "/gallery/",
    "/reviews/",
    "/pricing/",
    "/faq/",
    "/contact/",
    "/blog/",
    ...content.services.map((s) => `/services/${s.slug}/`),
    ...(process.env.SANITY_PROJECT_ID
      ? content.locations.map((l) => `/locations/${l.slug}/`)
      : []),
    ...content.posts.map((p) => `/blog/${p.slug}/`),
  ];
  return [...new Set(paths)].map((path) => ({
    url: new URL(path, origin).toString(),
  }));
}

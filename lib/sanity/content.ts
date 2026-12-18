import { createClient } from "@sanity/client";
import { cache } from "react";
import {
  business,
  services,
  locations,
  generalFaqs,
  phoneHref,
  whatsappHref,
  type Service,
  type Location,
} from "@/lib/content";
import { siteUrl } from "@/lib/seo";

export type Project = {
  title: string;
  description: string;
  image: string;
  alt: string;
};
export type Review = { quote: string; displayName: string };
export type Post = {
  slug: string;
  title: string;
  description: string;
  body: string;
};
export type Price = {
  title: string;
  amount: number;
  priceType: "starting" | "fixed";
  description: string;
};
export type ServiceLocation = {
  service: string;
  location: string;
  description: string;
};
export type SiteContent = {
  settings: typeof business;
  legal: { privacy: string; terms: string };
  services: Service[];
  locations: Location[];
  faqs: typeof generalFaqs;
  projects: Project[];
  reviews: Review[];
  posts: Post[];
  prices: Price[];
  serviceLocations: ServiceLocation[];
};

const starterPost: Post = {
  slug: "prepare-a-service-enquiry",
  title: "Preparing a home service enquiry",
  description: "The details that help describe a repair or maintenance issue.",
  body: "Start with the service you need and the locality of your home. Describe what you have noticed, when it began and whether the problem affects one fitting or several.\n\nIf you have a model number for an appliance, include it when you contact the business. Avoid opening electrical equipment or taking risks to gather information.\n\nAn enquiry starts a conversation about scope and availability. A visit and any estimate can be discussed during the callback.",
};

const query = `{
  "settings": *[_type == "siteSettings" && !(_id in path("drafts.**"))][0]{businessName, shortName, phone, whatsapp, privacyText, termsText, legalApproved},
  "services": *[_type == "service" && !(_id in path("drafts.**"))]{"slug": slug.current, title, shortTitle, summary, description, scope, faqs, "image": image.asset->url, "imageAlt": image.alt},
  "locations": *[_type == "location" && approved == true && !(_id in path("drafts.**"))]{"slug": slug.current, title, description},
  "faqs": *[_type == "faq" && !(_id in path("drafts.**"))]{question, answer},
  "projects": *[_type == "project" && approved == true && !(_id in path("drafts.**"))]{"slug": slug.current, title, description, "image": image.asset->url, "alt": image.alt},
  "reviews": *[_type == "testimonial" && approved == true && !(_id in path("drafts.**"))]{quote, displayName},
  "posts": *[_type == "blogPost" && approved == true && !(_id in path("drafts.**"))]{"slug": slug.current, title, description, body},
  "prices": *[_type == "pricingItem" && approved == true && !(_id in path("drafts.**"))]{title, amount, priceType, description}
  ,"serviceLocations": *[_type == "serviceLocation" && approved == true && !(_id in path("drafts.**"))]{"service": service->slug.current, "location": location->slug.current, description}
}`;

type CmsService = Partial<Service> & { slug: string };
type CmsResult = {
  settings?: {
    businessName?: string;
    shortName?: string;
    phone?: string;
    whatsapp?: string;
    privacyText?: string;
    termsText?: string;
    legalApproved?: boolean;
  };
  services?: CmsService[];
  locations?: Location[];
  faqs?: typeof generalFaqs;
  projects?: Project[];
  reviews?: Review[];
  posts?: Post[];
  prices?: Price[];
  serviceLocations?: ServiceLocation[];
};

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  const projectId = process.env.SANITY_PROJECT_ID;
  const release = process.env.RELEASE_BUILD === "1";
  if (
    release &&
    (!projectId ||
      !siteUrl()?.startsWith("https://") ||
      !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)
  )
    throw new Error(
      "Release build requires Sanity, an HTTPS site origin and a Turnstile site key.",
    );
  if (!projectId)
    return {
      settings: business,
      legal: { privacy: "", terms: "" },
      services,
      locations,
      faqs: generalFaqs,
      projects: [],
      reviews: [],
      posts: [starterPost],
      prices: [],
      serviceLocations: [],
    };
  const client = createClient({
    projectId,
    dataset: process.env.SANITY_DATASET || "production",
    apiVersion: "2025-02-19",
    useCdn: false,
    perspective: "published",
    token: process.env.SANITY_READ_TOKEN || undefined,
  });
  // A configured CMS failure fails the build so the last good deployment stays live.
  const data = await client.fetch<CmsResult>(query);
  if (
    release &&
    (!data.settings?.businessName ||
      !data.settings.shortName ||
      !data.settings.legalApproved ||
      !data.settings.privacyText ||
      !data.settings.termsText ||
      !phoneHref(process.env.NEXT_PUBLIC_PHONE || data.settings.phone || "") ||
      !whatsappHref(
        process.env.NEXT_PUBLIC_WHATSAPP || data.settings.whatsapp || "",
        "",
      ) ||
      !services.every((service) =>
        data.services?.some((item) => item.slug === service.slug),
      ) ||
      !data.locations?.some(
        (location) => location.slug && location.title && location.description,
      ))
  )
    throw new Error(
      "Release build requires approved site settings, contact numbers, services and locations.",
    );
  const validSlug = (slug: string) =>
    typeof slug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
  const cmsServices = (data.services || []).flatMap((item) => {
    const fallback = services.find((s) => s.slug === item.slug);
    if (!fallback) return [];
    return [
      {
        ...fallback,
        ...Object.fromEntries(
          Object.entries(item).filter(
            ([, value]) => value != null && value !== "",
          ),
        ),
        slug: fallback.slug,
      } as Service,
    ];
  });
  return {
    legal: {
      privacy: data.settings?.legalApproved
        ? data.settings.privacyText || ""
        : "",
      terms: data.settings?.legalApproved ? data.settings.termsText || "" : "",
    },
    settings: {
      ...business,
      name: data.settings?.businessName || business.name,
      shortName: data.settings?.shortName || business.shortName,
      phone: process.env.NEXT_PUBLIC_PHONE || data.settings?.phone || "",
      whatsapp:
        process.env.NEXT_PUBLIC_WHATSAPP || data.settings?.whatsapp || "",
    },
    services: cmsServices.length ? cmsServices : services,
    locations: (data.locations || []).filter(
      (l) => validSlug(l.slug) && l.title && l.description,
    ),
    faqs: data.faqs?.length ? data.faqs : generalFaqs,
    projects: (data.projects || []).filter((p) => p.image && p.alt),
    reviews: (data.reviews || []).filter((r) => r.quote && r.displayName),
    posts: [
      ...(data.posts || []).filter(
        (p) =>
          validSlug(p.slug) && p.title && p.body && p.slug !== starterPost.slug,
      ),
      starterPost,
    ],
    prices: (data.prices || []).filter(
      (p) =>
        typeof p.amount === "number" &&
        ["starting", "fixed"].includes(p.priceType),
    ),
    serviceLocations: (data.serviceLocations || []).filter(
      (s) => s.service && s.location && s.description,
    ),
  };
});

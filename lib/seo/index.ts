import type { Metadata } from "next";

export function siteUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
  if (!value) return null;
  try {
    const url = new URL(value);
    if (
      !["https:", "http:"].includes(url.protocol) ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    )
      return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function pageMetadata(
  path: string,
  title: string,
  description: string,
  noindex = false,
): Metadata {
  const origin = siteUrl();
  const url = origin ? new URL(path, origin).toString() : undefined;
  return {
    title,
    description,
    ...(url
      ? {
          alternates: { canonical: url },
          openGraph: { title, description, url, type: "website" },
        }
      : {}),
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

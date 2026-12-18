import type { Metadata } from "next";
import { SiteNav } from "@/components/navigation/site-nav";
import { Footer } from "@/components/layout/footer";
import { getSiteContent } from "@/lib/sanity/content";
import { siteUrl, pageMetadata } from "@/lib/seo";
import { StructuredData } from "@/components/seo/structured-data";
import { Measurement } from "@/components/layout/measurement";
import "./globals.css";
import "./home-styles.css";

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSiteContent();
  const title = `${settings.name} | Chennai`;
  const description =
    "Explore electrical, air conditioning, plumbing and home maintenance services in Chennai.";
  return {
    ...pageMetadata("/", title, description),
    icons: { icon: ["/favicon.ico", "/icons/mark.svg"] },
    ...(siteUrl() ? { metadataBase: new URL(siteUrl()!) } : {}),
    ...(process.env.GOOGLE_SITE_VERIFICATION
      ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
      : {}),
    title: { default: title, template: `%s | ${settings.shortName}` },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { settings } = await getSiteContent();
  const origin = siteUrl();
  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <body>
        {origin && (
          <StructuredData
            value={{
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              name: settings.name,
              url: origin,
              areaServed: "Chennai",
            }}
          />
        )}
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteNav settings={settings} />
        {children}
        <Footer settings={settings} />
        <Measurement
          gaId={process.env.NEXT_PUBLIC_GA_ID || ""}
          sentryDsn={process.env.NEXT_PUBLIC_SENTRY_DSN || ""}
        />
      </body>
    </html>
  );
}

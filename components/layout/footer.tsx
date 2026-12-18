import Link from "next/link";
import { Brand } from "@/components/layout/brand";
import { AnalyticsSettingsButton } from "@/components/layout/measurement";

export function Footer({
  settings,
}: {
  settings: { name: string; shortName: string };
}) {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <Brand {...settings} />
          <p>Home maintenance and repair enquiries in Chennai.</p>
        </div>
        <div>
          <h2>Explore</h2>
          <Link href="/services/">Services</Link>
          <Link href="/locations/">Service areas</Link>
          <Link href="/about/">About</Link>
        </div>
        <div>
          <h2>Information</h2>
          <Link href="/gallery/">Project gallery</Link>
          <Link href="/reviews/">Reviews</Link>
          <Link href="/faq/">FAQs</Link>
          <Link href="/blog/">Articles</Link>
        </div>
        <div>
          <h2>Get in touch</h2>
          <Link href="/contact/">Request a service</Link>
          <Link href="/pricing/">Pricing information</Link>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>
          © {new Date().getUTCFullYear()} {settings.name}
        </span>
        <div>
          <Link href="/privacy/">Privacy</Link>
          <Link href="/terms/">Terms</Link>
          {(process.env.NEXT_PUBLIC_GA_ID ||
            process.env.NEXT_PUBLIC_GOOGLE_ADS_SEND_TO) && (
            <AnalyticsSettingsButton />
          )}
        </div>
      </div>
    </footer>
  );
}

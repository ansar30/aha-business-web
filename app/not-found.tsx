import Link from "next/link";
import { PageIntro } from "@/components/layout/page-intro";

export default function NotFound() {
  return (
    <main id="main">
      <PageIntro
        title="Page not found"
        description="The page you requested is unavailable."
      />
      <div className="shell section">
        <Link className="button button-primary" href="/">
          Return to homepage
        </Link>
      </div>
    </main>
  );
}

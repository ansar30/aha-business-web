import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { siteUrl } from "@/lib/seo";
import { StructuredData } from "@/components/seo/structured-data";

export function PageIntro({
  title,
  description,
  parent,
}: {
  title: string;
  description: string;
  parent?: { label: string; href: string };
}) {
  const origin = siteUrl();
  return (
    <div className="page-intro">
      <div className="shell">
        {origin && (
          <StructuredData
            value={{
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: origin,
                },
                ...(parent
                  ? [
                      {
                        "@type": "ListItem",
                        position: 2,
                        name: parent.label,
                        item: new URL(parent.href, origin).toString(),
                      },
                    ]
                  : []),
                { "@type": "ListItem", position: parent ? 3 : 2, name: title },
              ],
            }}
          />
        )}
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <ChevronRight size={15} aria-hidden="true" />
          {parent && (
            <>
              <Link href={parent.href}>{parent.label}</Link>
              <ChevronRight size={15} aria-hidden="true" />
            </>
          )}
          <span aria-current="page">{title}</span>
        </nav>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </div>
  );
}

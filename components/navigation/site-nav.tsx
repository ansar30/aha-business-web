"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Brand } from "@/components/layout/brand";

const links = [
  ["/services/", "Services"],
  ["/locations/", "Service areas"],
  ["/about/", "About"],
  ["/contact/", "Contact"],
] as const;

export function SiteNav({
  settings,
}: {
  settings: { name: string; shortName: string };
}) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const setOpen = (value: boolean) => setOpenPath(value ? pathname : null);
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand {...settings} />
        <nav
          className={open ? "main-nav is-open" : "main-nav"}
          aria-label="Main navigation"
          id="main-navigation"
        >
          {links.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={
                pathname === href || pathname === href.slice(0, -1)
                  ? "page"
                  : undefined
              }
            >
              {label}
            </Link>
          ))}
          <Link
            className="mobile-enquire button button-primary"
            href="/contact/"
            onClick={() => setOpen(false)}
          >
            Request a service <ArrowUpRight size={17} />
          </Link>
        </nav>
        <Link className="header-cta button button-primary" href="/contact/">
          Request a service <ArrowUpRight size={17} />
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="main-navigation"
          aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

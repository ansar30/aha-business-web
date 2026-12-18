import Link from "next/link";

export function Brand({ shortName }: { name: string; shortName: string }) {
  return (
    <Link href="/" className="brand">
      <svg
        className="brand-mark"
        viewBox="0 0 44 44"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M5 21 22 6l17 15M10 19v18h24V19"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17 37V24h10v13M16 17h12"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        <strong>{shortName}</strong> <small>HOME SERVICES</small>
      </span>
    </Link>
  );
}

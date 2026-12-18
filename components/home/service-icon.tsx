import { Zap, Wind, Droplets, Hammer, type LucideIcon } from "lucide-react";

const icons: Record<string, LucideIcon> = {
  electrical: Zap,
  "air-conditioning": Wind,
  plumbing: Droplets,
  "home-maintenance": Hammer,
};

export function ServiceIcon({
  slug,
  size = 24,
}: {
  slug: string;
  size?: number;
}) {
  const Icon = icons[slug] || Hammer;
  return <Icon size={size} strokeWidth={1.7} aria-hidden="true" />;
}

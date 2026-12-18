"use client";

import { Phone, MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics/events";

export function TrackedContactLink({
  href,
  kind,
  service,
  locality,
}: {
  href: string;
  kind: "phone_click" | "whatsapp_click";
  service?: string;
  locality?: string;
}) {
  const whatsapp = kind === "whatsapp_click";
  return (
    <a
      className="button button-outline"
      href={href}
      {...(whatsapp ? { target: "_blank", rel: "noreferrer" } : {})}
      onClick={() => trackEvent(kind, { service, locality })}
    >
      {whatsapp ? <MessageCircle size={18} /> : <Phone size={18} />}
      {whatsapp ? "WhatsApp" : "Call"}
    </a>
  );
}

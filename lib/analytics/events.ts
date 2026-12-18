export type ConversionEvent =
  "phone_click" | "whatsapp_click" | "enquiry_submit_success";
type Context = { service?: string; locality?: string };

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(event: ConversionEvent, context: Context = {}) {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem("analytics-consent") !== "granted") return;
  } catch {
    return;
  }
  const services = [
    "electrical",
    "air-conditioning",
    "plumbing",
    "home-maintenance",
  ];
  const localities = [
    "Palavakkam",
    "Neelankarai",
    "Thiruvanmiyur",
    "Adyar",
    "Velachery",
  ];
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event,
    ...(context.service && services.includes(context.service)
      ? { service: context.service }
      : {}),
    ...(context.locality && localities.includes(context.locality)
      ? { locality: context.locality }
      : {}),
  });
  const adsDestination = process.env.NEXT_PUBLIC_GOOGLE_ADS_SEND_TO || "";
  if (
    event === "enquiry_submit_success" &&
    /^AW-\d+\/[A-Za-z0-9_-]+$/.test(adsDestination)
  )
    window.gtag?.("event", "conversion", { send_to: adsDestination });
}

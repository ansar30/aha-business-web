"use client";

import Script from "next/script";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  sanitizeEvent,
  privateDataCollection,
} from "@/lib/analytics/sentry-sanitize";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("analytics-preference", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("analytics-preference", callback);
  };
}
function consent() {
  try {
    return localStorage.getItem("analytics-consent") || "unknown";
  } catch {
    return "denied";
  }
}
function setConsent(value: "granted" | "denied") {
  try {
    localStorage.setItem("analytics-consent", value);
  } catch {
    return;
  }
  window.dispatchEvent(new Event("analytics-preference"));
}

export function AnalyticsSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("open-analytics-settings"))}
    >
      Analytics preferences
    </button>
  );
}

export function Measurement({
  gaId,
  sentryDsn,
}: {
  gaId: string;
  sentryDsn: string;
}) {
  const adsDestination = process.env.NEXT_PUBLIC_GOOGLE_ADS_SEND_TO || "";
  const adsId = /^AW-\d+\/[A-Za-z0-9_-]+$/.test(adsDestination)
    ? adsDestination.split("/")[0]
    : "";
  const tagId = gaId || adsId;
  const pathname = usePathname();
  const preference = useSyncExternalStore(subscribe, consent, () => "unknown");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gaReady, setGaReady] = useState(false);
  useEffect(() => {
    const open = () => setSettingsOpen(true);
    window.addEventListener("open-analytics-settings", open);
    return () => window.removeEventListener("open-analytics-settings", open);
  }, []);
  useEffect(() => {
    if (!sentryDsn) return;
    let active = true;
    let cleanup: (() => void) | undefined;
    void import("@sentry/browser").then((sentry) => {
      if (!active) return;
      sentry.init({
        dsn: sentryDsn,
        dataCollection: privateDataCollection,
        defaultIntegrations: false,
        beforeSend: sanitizeEvent,
      });
      const onError = (event: ErrorEvent) =>
        sentry.captureException(event.error || new Error("Browser error"));
      const onRejection = () =>
        sentry.captureException(new Error("Unhandled rejection"));
      window.addEventListener("error", onError);
      window.addEventListener("unhandledrejection", onRejection);
      cleanup = () => {
        window.removeEventListener("error", onError);
        window.removeEventListener("unhandledrejection", onRejection);
      };
    });
    return () => {
      active = false;
      cleanup?.();
    };
  }, [sentryDsn]);
  useEffect(() => {
    if (preference === "granted" && gaReady)
      window.gtag?.("event", "page_view", {
        page_path: pathname,
        page_location: window.location.origin + pathname,
      });
  }, [preference, gaReady, pathname]);
  const choose = (value: "granted" | "denied") => {
    setConsent(value);
    setSettingsOpen(false);
    (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] =
      value === "denied";
  };
  return (
    <>
      {tagId && preference === "granted" && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tagId)}`}
            strategy="afterInteractive"
            onReady={() => {
              window.dataLayer = window.dataLayer || [];
              window.gtag = function () {
                // The Google tag command queue expects an arguments object.
                // eslint-disable-next-line prefer-rest-params
                const command = arguments as unknown as Record<string, unknown>;
                window.dataLayer?.push(command);
              };
              window.gtag("js", new Date());
              for (const id of [gaId, adsId].filter(Boolean))
                window.gtag("config", id, {
                  send_page_view: false,
                  allow_google_signals: false,
                  allow_ad_personalization_signals: false,
                  page_location:
                    window.location.origin + window.location.pathname,
                });
              setGaReady(true);
            }}
          />
        </>
      )}
      {tagId && (preference === "unknown" || settingsOpen) && (
        <section className="consent-banner" aria-label="Analytics preferences">
          <div>
            <strong>Website analytics</strong>
            <p>
              Allow anonymous usage measurement to help improve this website.{" "}
              <Link href="/privacy/">Privacy policy</Link>
            </p>
          </div>
          <div className="action-row">
            <button
              className="button button-outline"
              onClick={() => choose("denied")}
            >
              Decline
            </button>
            <button
              className="button button-primary"
              onClick={() => choose("granted")}
            >
              Allow analytics
            </button>
          </div>
        </section>
      )}
    </>
  );
}

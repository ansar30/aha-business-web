import { sentryPagesPlugin } from "@sentry/cloudflare";
import {
  sanitizeEvent,
  privateDataCollection,
} from "../lib/analytics/sentry-sanitize";

export const onRequest = sentryPagesPlugin<{ SENTRY_DSN?: string }>(
  (context) => ({
    dsn: context.env.SENTRY_DSN,
    dataCollection: privateDataCollection,
    tracesSampleRate: 0,
    beforeSend: sanitizeEvent,
  }),
);

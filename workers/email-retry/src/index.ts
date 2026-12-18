import { processOutbox } from "../../../lib/server/outbox";
import type { EmailEnv } from "../../../lib/server/types";
import type { ExportedHandler } from "@cloudflare/workers-types";
import { withSentry } from "@sentry/cloudflare";
import {
  sanitizeEvent,
  privateDataCollection,
} from "../../../lib/analytics/sentry-sanitize";

type WorkerEnv = EmailEnv & { SENTRY_DSN?: string };
const worker: ExportedHandler<WorkerEnv> = {
  async scheduled(_event, env) {
    try {
      await processOutbox(env);
    } catch {
      console.error("email_outbox_processing_failed");
      throw new Error("email_outbox_processing_failed");
    }
  },
};

export default withSentry(
  (env: WorkerEnv) => ({
    dsn: env.SENTRY_DSN,
    dataCollection: privateDataCollection,
    tracesSampleRate: 0,
    beforeSend: sanitizeEvent,
  }),
  worker,
);

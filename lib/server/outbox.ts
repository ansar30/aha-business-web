import type { EmailEnv } from "@/lib/server/types";
import { captureMessage } from "@sentry/cloudflare";

export const MAX_ATTEMPTS = 6;
export const BATCH_SIZE = 5;
export const LEASE_SECONDS = 120;

export function retryDelay(attempt: number) {
  return Math.min(3600, 60 * 2 ** Math.max(0, attempt - 1));
}

type Claimed = { id: string; enquiry_id: string; attempts: number };
type EnquiryRow = {
  name: string;
  phone: string;
  service: string;
  locality: string;
  description: string;
  callback: string;
};

export async function claimDue(
  db: EmailEnv["DB"],
  now: number,
  token: string,
): Promise<Claimed[]> {
  await db
    .prepare(
      `UPDATE email_outbox SET status = 'failed', last_error = 'attempt_limit',
    lease_token = NULL, lease_until = NULL WHERE status = 'processing' AND lease_until <= ? AND attempts >= ?`,
    )
    .bind(now, MAX_ATTEMPTS)
    .run();
  const result = await db
    .prepare(
      `UPDATE email_outbox SET status = 'processing', attempts = attempts + 1,
    lease_token = ?, lease_until = ? WHERE id IN (
      SELECT id FROM email_outbox WHERE attempts < ? AND
      ((status = 'pending' AND next_attempt_at <= ?) OR (status = 'processing' AND lease_until <= ?))
      ORDER BY next_attempt_at, id LIMIT ?
    ) RETURNING id, enquiry_id, attempts`,
    )
    .bind(token, now + LEASE_SECONDS, MAX_ATTEMPTS, now, now, BATCH_SIZE)
    .all<Claimed>();
  return result.results;
}

export async function processOutbox(
  env: EmailEnv,
  fetcher: typeof fetch = fetch,
  now = Math.floor(Date.now() / 1000),
) {
  if (
    !env.DB ||
    !env.RESEND_API_KEY ||
    !env.NOTIFICATION_FROM ||
    !env.NOTIFICATION_TO
  )
    throw new Error("notification_configuration_missing");
  const token = crypto.randomUUID();
  const rows = await claimDue(env.DB, now, token);
  let sent = 0;
  let failed = 0;
  for (const row of rows) {
    let error = "";
    try {
      const enquiry = await env.DB.prepare(
        "SELECT name, phone, service, locality, description, callback FROM enquiries WHERE id = ?",
      )
        .bind(row.enquiry_id)
        .first<EnquiryRow>();
      if (!enquiry) throw new Error("enquiry_missing");
      const result = await fetcher("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `enquiry-notification/${row.id}`,
        },
        body: JSON.stringify({
          from: env.NOTIFICATION_FROM,
          to: [env.NOTIFICATION_TO],
          subject: "New home service enquiry",
          text: `Enquiry: ${row.enquiry_id}\nName: ${enquiry.name}\nPhone: ${enquiry.phone}\nService: ${enquiry.service}\nLocality: ${enquiry.locality}\nCallback: ${enquiry.callback || "Any time"}\n\nIssue: ${enquiry.description}`,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!result.ok) error = `provider_http_${result.status}`;
    } catch {
      error = "delivery_unavailable";
    }
    if (!error) {
      await env.DB.prepare(
        "UPDATE email_outbox SET status = 'sent', sent_at = ?, lease_token = NULL, lease_until = NULL, last_error = NULL WHERE id = ? AND lease_token = ?",
      )
        .bind(now, row.id, token)
        .run();
      sent++;
    } else {
      const permanent = row.attempts >= MAX_ATTEMPTS;
      await env.DB.prepare(
        "UPDATE email_outbox SET status = ?, next_attempt_at = ?, last_error = ?, lease_token = NULL, lease_until = NULL WHERE id = ? AND lease_token = ?",
      )
        .bind(
          permanent ? "failed" : "pending",
          now + retryDelay(row.attempts),
          error,
          row.id,
          token,
        )
        .run();
      if (permanent) failed++;
    }
  }
  await env.DB.prepare("DELETE FROM rate_limits WHERE expires_at <= ?")
    .bind(now)
    .run();
  if (failed) {
    console.error("email_outbox_permanent_failure", { count: failed });
    captureMessage("email_outbox_permanent_failure", "error");
  }
  return { claimed: rows.length, sent, failed };
}

# Security

Private enquiries are stored only in D1. The API enforces same-origin requests, bounded JSON bodies, Zod validation, Turnstile verification, a honeypot, hashed IP rate limits and idempotency. Enquiry and outbox inserts use a D1 atomic batch. SQL values are bound parameters.

Use least-privilege tokens and encrypted Cloudflare secrets. Never commit .env.local, .dev.vars, database exports or customer data. Rotate credentials after suspected exposure. Browser and server Sentry events are scrubbed and data collection is restricted. Logs contain operational codes and counts only.

Static security headers are in public/_headers. The CSP allows inline scripts required by the static Next.js output and configured external integrations. Test headers and third-party integrations on the deployed site. HTTPS is enforced at Cloudflare.

Analytics loads after opt-in and can be disabled through footer preferences. Only allowlisted service and locality values are included in custom events. Legal content, consent requirements and retention need owner review before launch.

Report incidents to the designated business and technical owners. Rotate affected secrets, review access and logs, and follow the recovery runbook.

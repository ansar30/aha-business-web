# Architecture

Next.js App Router exports static HTML to out/. Dynamic content is enumerated at build time from Sanity. Pages Functions handle private HTTP requests under /api. D1 stores enquiries and email outbox records in a single atomic batch. A scheduled Worker claims due outbox records and calls Resend. Turnstile protects submissions. Cloudflare Pages serves the static output over HTTPS.

Public content never contains private enquiries. Sanity publishing triggers a Pages deploy hook. Build failure leaves the previous successful deployment live. GA4 is optional until consent and measurement configuration are approved. See [decisions](DECISIONS.md) for configuration boundaries.

# Release report

## Current phase and status

Implementation through prompt 6 is present. Release classification is DEVELOPMENT. Verified mandatory requirements are 0 of 15, or 0%, under the full acceptance criteria. Local checks cover substantial implementation behavior. Owner approvals and live integrations remain open.

## Completed

Static Next.js pages, responsive navigation, service and locality templates, Sanity schemas and build-time content, D1 migrations and enquiry API, scheduled email retries, consent-aware analytics, SEO, security headers and monitoring integration. CI and operational runbooks are included.

## Verification

See [test matrix](TEST_MATRIX.md) for commands and results. TypeScript, lint, 18 unit and integration tests, four Chromium tests, static build, export checks and dependency audit passed locally. The Cloudflare worker dry run and local Pages health check passed.

## Decisions

The working brand is Hearthline. Locality examples remain unconfirmed and noindex until approved CMS content exists. Stock photographs are illustrative. The initial editorial article makes the blog route available without requiring published CMS posts. Service identifiers are fixed to the four approved categories. The email worker uses bounded leases and provider idempotency, with no exactly-once delivery claim.

## Remaining work

- Confirm business identity, contact numbers, coverage, images, pricing and legal text.
- Configure Sanity, Cloudflare Pages and D1, Turnstile, Resend, Sentry and approved analytics.
- Verify CMS publishing, deployment failure retention, real submissions and email delivery in staging.
- Complete manual accessibility, Safari, Firefox, Edge and mobile device checks.
- Measure Lighthouse performance and production CPU usage. Field INP requires sufficient traffic.
- Configure uptime alerts, retention, recovery and rollback ownership, then run production smoke tests.

## Risks and cost

The Worker and Pages Functions must be measured against free-tier CPU limits. External credentials and provider quotas can interrupt service. The target recurring infrastructure subscription cost is zero, excluding the domain. See [cost and limits](COST_AND_LIMITS.md).

## Changed areas

Application routes and components, content and SEO libraries, Sanity schemas, D1 schema and migrations, Pages Functions, email worker, automated tests, CI and documentation. See the [tracker](PROJECT_TRACKER.md) for requirement-level references.

## Next task

Configure an approved staging environment and verify the complete enquiry-to-notification journey. Follow [deployment](DEPLOYMENT.md) and [recovery](BACKUP-AND-RECOVERY.md) before production release.

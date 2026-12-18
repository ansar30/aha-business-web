# Project tracker

Release classification **DEVELOPMENT**. Implementation spans prompts 1–6. Production verification remains outstanding.

| ID     | Description          | Priority  | Status      | Implementation                                   | Test evidence                                  | Blocker                                  |
| ------ | -------------------- | --------- | ----------- | ------------------------------------------------ | ---------------------------------------------- | ---------------------------------------- |
| FR-001 | Homepage             | Mandatory | BLOCKED     | app/page.tsx                                     | Chromium navigation, axe                       | Approved projects and reviews            |
| FR-002 | Services             | Mandatory | IMPLEMENTED | app/services, lib/sanity/content.ts              | Static build and export link checks            | Live Sanity publishing                   |
| FR-003 | Localities           | Mandatory | BLOCKED     | app/locations                                    | Static build, candidate pages noindex          | Owner-confirmed coverage                 |
| FR-004 | Phone                | Mandatory | BLOCKED     | components/layout/contact-actions.tsx            | Unit link test                                 | Confirmed number                         |
| FR-005 | WhatsApp             | Mandatory | BLOCKED     | components/layout/contact-actions.tsx            | Unit encoding test                             | Confirmed number                         |
| FR-006 | Enquiry form         | Mandatory | IMPLEMENTED | components/forms, lib/validation                 | Chromium retry test, validation tests          | Live Turnstile verification              |
| FR-007 | Persistence          | Mandatory | IMPLEMENTED | functions/api/enquiries.ts, db                   | Local D1 atomicity, idempotency and rate tests | Production binding                       |
| FR-008 | Email outbox         | Mandatory | IMPLEMENTED | workers/email-retry, lib/server/outbox.ts        | Local D1 lease and mocked delivery tests       | Live Resend delivery                     |
| FR-009 | CMS                  | Mandatory | BLOCKED     | sanity/schemas, lib/sanity                       | Static fallback build                          | Sanity project and webhook verification  |
| FR-010 | Reviews and projects | Mandatory | BLOCKED     | app/reviews, app/gallery                         | Empty-state build                              | Approved reviews and images              |
| FR-011 | Pricing              | Mandatory | IMPLEMENTED | app/pricing                                      | Static build                                   | Approved prices if published             |
| FR-012 | Analytics            | Mandatory | BLOCKED     | lib/analytics, components/layout/measurement.tsx | Browser success/failure event test             | GA4 consent and property verification    |
| FR-013 | SEO                  | Mandatory | IMPLEMENTED | lib/seo, app/sitemap.ts, app/robots.ts           | Export link checks, metadata unit test         | Production origin and Search Console     |
| FR-014 | Security and privacy | Mandatory | BLOCKED     | functions, public/_headers, app/privacy          | Local validation, security and audit checks    | Legal approval and staging controls      |
| FR-015 | Operations           | Mandatory | BLOCKED     | docs/MONITORING.md, workers/email-retry          | Worker dry run and local health check          | Live monitoring, recovery and deployment |

Verified mandatory requirements 0 / 15 × 100 = **0%**. Verification includes the applicable business and production acceptance criteria. No optional requirements have been deferred.

See [test matrix](TEST_MATRIX.md), [risks](RISKS_AND_BLOCKERS.md) and [release checklist](RELEASE_CHECKLIST.md).

# Test matrix

Local evidence from 18 December 2026. External checks remain pending.

| ID     | Scenario              | Result  | Evidence                                                                 |
| ------ | --------------------- | ------- | ------------------------------------------------------------------------ |
| TC-001 | Valid enquiry         | PASS    | Local D1 atomic insert                                                   |
| TC-002 | Missing fields        | PASS    | Integration validation                                                   |
| TC-003 | Invalid phone         | PASS    | Unit and integration                                                     |
| TC-004 | Invalid service       | PASS    | Integration validation                                                   |
| TC-005 | Invalid Turnstile     | PASS    | Mock verification and hostname check; live pending                       |
| TC-006 | Honeypot              | PASS    | Integration rejection                                                    |
| TC-007 | Duplicate submission  | PASS    | Concurrent D1 idempotency                                                |
| TC-008 | Database unavailable  | PASS    | 503 and rollback tests                                                   |
| TC-009 | Email unavailable     | PASS    | Mock provider, D1 retained                                               |
| TC-010 | Email retry           | PASS    | Mock provider, sent state                                                |
| TC-011 | Maximum retries       | PASS    | D1 permanent failure                                                     |
| TC-012 | Concurrent processing | PASS    | D1 lease test                                                            |
| TC-013 | Malicious input       | PASS    | Text storage and JSON-LD escaping                                        |
| TC-014 | Phone link            | PASS    | Unit validation                                                          |
| TC-015 | WhatsApp link         | PASS    | Unit encoding                                                            |
| TC-016 | Successful analytics  | PASS    | Chromium with mocked API                                                 |
| TC-017 | Failed analytics      | PASS    | Chromium with mocked API                                                 |
| TC-018 | CMS update            | PENDING | Requires configured Sanity and Pages                                     |
| TC-019 | Failed deployment     | PENDING | Requires Pages preview deployment                                        |
| TC-020 | Mobile navigation     | PASS    | Chromium at 360, 768, 1024 and 1440 px                                   |
| TC-021 | Invalid URL           | PASS    | Chromium 404                                                             |
| TC-022 | Sitemap and metadata  | PARTIAL | Export artifact and metadata checks; production origin pending           |
| TC-023 | Secrets exposure      | PASS    | Export secret-pattern scan and npm audit                                 |
| TC-024 | Rate limit            | PASS    | Local D1 integration                                                     |
| TC-025 | Accessibility         | PARTIAL | Chromium axe homepage passes; manual assistive technology review pending |

Commands and results

- `npm run typecheck` and `npm run lint` passed.
- `npm test` passed 18 tests using local D1 and mocked external providers.
- `npm run test:e2e` passed 4 Chromium tests.
- `npm run build` produced static output, and `npm run verify:export` checked 25 HTML files.
- `npm run db:migrate:local` applied both migrations.
- `npx wrangler deploy --dry-run --config workers/email-retry/wrangler.jsonc` built the worker.
- Local Pages `GET /api/health` returned 200 and an unauthenticated cross-origin POST returned 403.
- `npm audit` reported zero vulnerabilities after targeted dependency overrides.

Lighthouse performance, field INP, cross-browser manual checks, real CMS publishing, real Turnstile, email delivery and production smoke tests remain unverified.

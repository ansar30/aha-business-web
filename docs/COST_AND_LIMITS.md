# Cost and limits

Reviewed 18 December 2026. The target is zero recurring infrastructure subscriptions on free plans, excluding domain registration. No paid services have been enabled. Recheck limits and billing settings before deployment.

| Provider                    | Free-plan reference                                                                             | Expected use                                        |
| --------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Cloudflare Pages            | 500 builds/month, one concurrent build                                                          | Code and CMS publishes                              |
| Workers and Pages Functions | 100,000 shared requests/day, 10 ms CPU per invocation                                           | Enquiries, health checks and 288 scheduled runs/day |
| D1                          | 5 million rows read/day, 100,000 rows written/day, 5 GB total, 500 MB per database              | Low-volume enquiries and outbox                     |
| Sanity                      | 250,000 API requests/month, 1 million CDN requests/month, 100 GB bandwidth and 10,000 documents | Build-time reads and editor use                     |
| Resend                      | 3,000 emails/month, 100/day                                                                     | One notification per enquiry plus retries           |
| Sentry                      | Developer plan includes 5,000 errors                                                            | Sampled operational errors                          |

Static Pages requests do not invoke Functions under public/_routes.json. The worker polls every five minutes and makes a small number of indexed D1 queries per run. Actual traffic and CPU use have not been measured in production.

Monitor Pages builds, Workers CPU and requests, D1 row metrics and storage, Sanity usage, Resend delivery volume and Sentry quota. Free-plan caps can interrupt service. Review capacity before reaching 80% of a quota. Obtain approval before enabling paid plans or overage billing. Configure external uptime monitoring on a free plan and confirm its limits with the chosen provider.

Sources: [Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [Sanity quotas](https://www.sanity.io/docs/help/understanding-quotas), [Sanity pricing](https://www.sanity.io/pricing), [Resend pricing](https://resend.com/pricing), [Sentry pricing](https://sentry.io/pricing/).

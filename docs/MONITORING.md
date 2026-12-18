# Monitoring

Assign an owner and backup before launch. Configure an external free-tier uptime monitor for the homepage and /api/health. The health endpoint checks D1 connectivity and exposes only a status. Configure Sentry projects and DSNs for browser, Pages and the scheduled worker. Test a sanitized error in a preview environment.

Enable Cloudflare observability for the worker and inspect scheduled runs, exceptions, CPU and request limits. Alert on failed outbox rows and repeated worker failures. Query `SELECT status, COUNT(*) FROM email_outbox GROUP BY status` using the D1 console or Wrangler. Restrict access to operators.

Check Pages deployment failures and Sanity webhook delivery. Subscribe the owner to deployment notifications. Review GA4 key events only after consent. Phone and WhatsApp clicks represent intent, while enquiry_submit_success requires a persisted record.

For synthetic checks, prefer health and static routes. Use an explicitly designated test environment and test recipient for end-to-end submissions. Avoid sending synthetic customer records to production.

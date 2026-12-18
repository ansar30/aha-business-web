# Deployment

## Configuration

1. Confirm the business identity, public contact numbers, service coverage, imagery, pricing, legal text and retention policy. Replace the working Hearthline name in lib/content.ts and metadata if needed, or publish site settings in Sanity.
2. Configure Sanity following [CMS setup](CMS_SETUP.md). Set the production origin in NEXT_PUBLIC_SITE_URL without a path. Set NEXT_PUBLIC_PHONE and NEXT_PUBLIC_WHATSAPP to confirmed international numbers if not supplied by Sanity.
3. Create a Cloudflare Pages project connected to the GitHub production branch. Set the build command to `npm run build` and output directory to `out`. Use Node 24.15 or newer within the supported LTS line. Enable preview deployments for branches.
4. Create a D1 database with `npx wrangler d1 create hearthline-enquiries`. Replace the all-zero database ID in both Wrangler configuration files with the returned ID. Bind it as DB in Pages and the worker. Apply migrations with `npx wrangler d1 migrations apply hearthline-enquiries --remote` after verifying the target account.
5. Configure the public Turnstile site key in the build as NEXT_PUBLIC_TURNSTILE_SITE_KEY. Set TURNSTILE_SECRET_KEY and a strong random RATE_LIMIT_SALT as encrypted Pages secrets. Restrict the widget to the production and approved preview hostnames.
6. Configure Resend with a verified sending domain. Set RESEND_API_KEY, NOTIFICATION_FROM and NOTIFICATION_TO as worker secrets using `npx wrangler secret put NAME --config workers/email-retry/wrangler.jsonc`. Deploy the worker with `npx wrangler deploy --config workers/email-retry/wrangler.jsonc`.
7. Configure SENTRY_DSN for Pages Functions and worker, and NEXT_PUBLIC_SENTRY_DSN for browser monitoring. Configure NEXT_PUBLIC_GA_ID only after analytics approval. Add Search Console verification using the chosen DNS method.
8. Set the custom domain and verify HTTPS. Configure the Sanity deploy hook and monitoring. Test a preview before promoting production.

Set RELEASE_BUILD=1 for the production build. The build checks for an HTTPS origin, Sanity content, contact numbers, a Turnstile site key and approved legal text. GOOGLE_SITE_VERIFICATION supports a Search Console meta token. NEXT_PUBLIC_GOOGLE_ADS_SEND_TO may be set after approval to an AW-ID/label destination for successful enquiries.

Cloudflare Pages and the scheduled worker are separate deployments. Configure production secrets in the respective service. The checked-in database ID is a local placeholder and must be replaced for production. Keep deploy hooks and credentials private.

## Verification

Run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` and `npm run test:e2e`. Verify a real enquiry persists, the notification arrives, retry recovery works, and contact links use approved numbers. Check sitemap, canonical URLs, robots, structured data and security headers on the deployed domain.

## Rollback

Select the previous successful deployment in Cloudflare Pages and roll back. Roll back the worker to a compatible version using Cloudflare's deployment controls. Database migrations are forward-only. Review compatibility and take a backup before schema changes. Verify health and enquiry processing after rollback.

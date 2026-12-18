# Hearthline Home Services

A static-first Chennai home-services enquiry website. Hearthline is a working name pending owner approval.

## Local development

Use Node.js 24.15 or newer on the Node 24 LTS line.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. On PowerShell, use `Copy-Item .env.example .env.local`.

The unconfigured frontend uses editorial service descriptions and unconfirmed locality examples. It contains no fabricated reviews, prices or business contact numbers. The enquiry form becomes available when a Turnstile site key is configured.

## Cloudflare local development

Set NEXT_PUBLIC_TURNSTILE_SITE_KEY in .env.local and copy .dev.vars.example to .dev.vars. Use a staging Turnstile widget and secret with the local hostname allowed. The server checks hostname and action, so Cloudflare dummy keys cannot pass the full verification checks.

```sh
npm run db:migrate:local
npm run build
npm run start:static
```

Open http://localhost:8788. Pages Functions and local D1 are available there. The Next development server serves the frontend only.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm audit
```

Integration tests use an isolated local D1 binding. Browser tests mock the Turnstile widget and enquiry response. Real provider verification remains a staging task.

## Content and deployment

Run `npm run studio` with Sanity project variables configured. See [CMS setup](docs/CMS_SETUP.md), [deployment](docs/DEPLOYMENT.md), [monitoring](docs/MONITORING.md), [security](docs/SECURITY.md) and [recovery](docs/BACKUP-AND-RECOVERY.md).

The static export is in `out/`. Configure Cloudflare Pages to build with `npm run build` and publish `out`. Set RELEASE_BUILD=1 for production to enforce required public configuration. The email retry worker is deployed separately.

See the [project tracker](docs/PROJECT_TRACKER.md) for evidence and outstanding release gates. Keep credentials and customer data out of Git.

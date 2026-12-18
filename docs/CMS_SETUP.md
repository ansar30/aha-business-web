# Sanity setup

Create a free Sanity project and dataset in the Sanity management console. Set SANITY_PROJECT_ID and SANITY_DATASET in .env.local. For a private dataset, set SANITY_READ_TOKEN to a read-only token in the build environment. Never prefix the token with NEXT_PUBLIC.

Run `npx sanity dev` from the repository root with the variables available to the process. Deploy the Studio separately with `npx sanity deploy` after configuring the project. Add the Studio origin to Sanity CORS with authentication enabled.

Create one site settings document. Publish the four service documents using the identifiers in lib/content.ts. Publish only confirmed locations and mark them approved. Reviews, projects, posts and prices require approval. Public content is fetched during the build. Private enquiries never belong in the CMS.

Add the owner-approved privacy policy and terms to site settings and enable legal approval. RELEASE_BUILD=1 requires both documents and approved contact and coverage configuration.

In Cloudflare Pages create a deploy hook for the production branch. In Sanity configure a GROQ webhook for published document changes, targeting the deploy hook URL with POST. Treat the hook URL as a secret. Test a publish and a deliberately failed preview build before launch. Failed builds must leave the last successful production deployment active.

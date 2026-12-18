# Project instructions

Before changes read docs/PROJECT_SPEC.md, docs/ARCHITECTURE.md, docs/PROJECT_TRACKER.md, docs/DECISIONS.md and docs/ACCEPTANCE_CRITERIA.md. Inspect git status and preserve unrelated changes.

Use Next.js static export, Cloudflare Pages Functions and D1. Keep private enquiries out of Sanity and public assets. Never commit secrets. Run typecheck, lint, tests and build for relevant changes. Update the tracker and test matrix with actual evidence. Record decisions and blockers. Never claim production readiness without release evidence.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

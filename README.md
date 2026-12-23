# Nexium Summarizer

An interactive bilingual blog summary sample demo built with Next.js, React,
TypeScript, Tailwind, Framer Motion and the original glassmorphic UI.

## Public portfolio demo

- Choose Productivity Blog or Mindfulness Blog, then Summarize.
- Both English and Urdu summaries are predefined examples, not live AI
  generation or web scraping. Unsupported URLs show an honest message.
- History is saved in the current browser only (two known sample IDs).
  Reload restores saved samples; deletion affects only this browser.
- If browser storage is blocked, the sample remains visible and a clear
  message says that it was not saved. No false cloud-save confirmation.
- The public build needs **no Supabase, MongoDB or AI credentials**. It
  sends no database requests, even if both cloud databases are paused.
- The original styling, cards, animations, particles and theme are retained.

## Run

Use Node.js 22 or newer and pnpm with support for lockfile version 9.
The original npm lockfile was out of sync; pnpm is the canonical lockfile.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

Open http://localhost:3000. No environment file is needed.

```sh
node --test tests/demo-history.test.mjs
pnpm exec tsc --noEmit
pnpm build
pnpm start
```

The storage tests use Node.js 22.18+ (or Node.js 24) for TypeScript stripping.
The optional end-to-end browser checks in `tests/demo-browser.py` need
Python Playwright and Chromium. Start the production build with
`pnpm start --port 3034` first, then run `python tests/demo-browser.py`;
set `DEMO_BASE_URL` if using a different port, and
`CHROMIUM_EXECUTABLE` if Chromium is installed outside Playwright.

## Original dual-database implementation

The original Nexium internship project demonstrated Supabase relational
storage and MongoDB document storage. Its original clients, routes, page
source and historical README are preserved in [legacy-cloud](legacy-cloud/README.md)
and Git history. Those endpoints are **not** deployed by this public demo.
Existing cloud records and schema are untouched; this is not a database
migration. The original integration should only be restored behind proper
authentication and scoped authorization.

The cloud project can still pause on free tiers, but that no longer affects
the portfolio visitors. Do not claim that this sample demo generates actual
AI summaries or stores visitor history in either cloud database.

Suggested portfolio description after deployment:
> Interactive bilingual blog-summary demo with browser-local history.
> Original Nexium internship project demonstrates Supabase and MongoDB integration.

## Deployment

Review this branch and its production preview before merging. Any existing
Vercel database environment variables are unused and can remain in place
for this preview; no secrets are required. Ensure the Vercel Install Command
uses `pnpm install --frozen-lockfile --ignore-scripts`. Deploying the app does not modify either
database. Removing or securing external public database policies is a
separate configuration task (not performed by this patch).

## Author

Jamal Nadeem ([GitHub](https://github.com/beginnercodee)). MIT license.

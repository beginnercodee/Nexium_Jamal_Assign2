# The Summarizer

An interactive bilingual blog-summary portfolio demo built during my Nexium Technologies internship (July–August 2025). The current public version preserves the original interface without depending on a cloud database that can pause when inactive.

[Live demo](https://nexium-blog-summariser.vercel.app/) · [Portfolio](https://jamalnadeem.com/) · [Original cloud integration](legacy-cloud/README.md)

## What you can try

- Choose **Productivity Blog** or **Mindfulness Blog**, then select **Summarize**.
- View both English and Urdu example summaries.
- Save, reload and delete sample history in your own browser. Repeated samples are de-duplicated.
- Switch between light and dark themes; the responsive glassmorphic interface includes animated cards and a particle background.
- Unsupported URLs are rejected. If browser storage is unavailable, the example remains visible with an explicit not-saved message.

**Demo scope:** the two summaries are predefined examples, not live AI generation or web scraping. Only the known fictional sample URLs are persisted locally. The public app does not read or write Supabase or MongoDB and needs no database or AI credentials. Browser history is not synchronized across devices.

## Technology

| Layer | Current public demo |
| --- | --- |
| Application | Next.js 15.5.31 App Router, React 19.2.9, TypeScript |
| UI | Tailwind CSS 4.3.5, shadcn/ui components, Framer Motion, tsParticles, Lucide, Sonner |
| History | Browser localStorage with validated sample identifiers |
| Theme | next-themes |
| Deployment | Vercel |

Supabase relational storage and MongoDB document storage were demonstrated in the original internship version and are retained as archived work, not active public services.

## Getting started

Use Node.js 22.18+ (Node.js 24 also works for the TypeScript-based tests) and pnpm compatible with lockfile version 9 (tested with pnpm 11.25.0). No `.env` file or credentials are required for the public demo.

```sh
git clone https://github.com/beginnercodee/Nexium_Jamal_Assign2.git
cd Nexium_Jamal_Assign2
pnpm install --frozen-lockfile --ignore-scripts
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Use the provided sample buttons, not arbitrary real blog URLs.

## Project structure

```text
src/
  app/                 # App Router page, layout and styles
  components/          # Shared UI, particles and theme controls
  lib/demo-history.ts  # Samples, validation and local history
legacy-cloud/          # Archived source and historical cloud documentation
public/                # Static assets
tests/                 # Storage unit tests and browser smoke tests
```

## Verification and maintenance

```sh
pnpm test
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm start
```

If a fresh pnpm 11 installation reports that ESLint cannot resolve a transitive plugin such as `eslint-plugin-react-hooks`, run lint and build with pnpm’s internal hoist directory on `NODE_PATH`. From a Bash-compatible shell:

```sh
export NODE_PATH="$PWD/node_modules/.pnpm/node_modules"
pnpm lint
pnpm build
unset NODE_PATH
```

This is a local troubleshooting step for the legacy Next.js ESLint compatibility configuration; it does not require installing additional packages or modifying the lockfile.

The nine storage unit tests cover validation, persistence, de-duplication, removal, isolated storage, malformed values, storage errors and bilingual content.

For optional browser smoke tests, install Python Playwright and a Chromium browser, then run:

```sh
# Terminal 1, after pnpm build
pnpm start --port 3034

# Terminal 2
python -m pip install playwright
python -m playwright install chromium
python tests/demo-browser.py
```

The browser suite checks both samples, reload/delete behavior, dark/mobile rendering, unsupported URLs, storage failures and the absence of external/API requests. The two removed legacy API routes are checked for 404 responses on the **local** preview. Use `DEMO_BASE_URL` to change the local test URL, or `CHROMIUM_EXECUTABLE` for an existing browser executable.

Keep the pnpm lockfile and `pnpm-workspace.yaml` committed. Run `pnpm audit --prod` and `pnpm audit` before releases. The December 2026 maintenance update removes unused cloud SDKs from the active dependency graph and pins patched transitive dependencies. A follow-up update refreshes the TypeScript ESLint tooling and patched filesystem and glob-matching dependencies; both production and full dependency audits report zero known vulnerabilities as of December 30, 2026.

## Deployment

Deploy the main branch on Vercel using the Next.js framework preset and the pnpm lockfile. Install with `pnpm install --frozen-lockfile --ignore-scripts` and build with `pnpm build`. Cloud SDKs are deliberately excluded from the public package manifest; any historical database environment variables are unused in the public build. Deploying does not migrate, modify or delete the historical cloud records.

## Legacy cloud implementation

The [legacy-cloud archive](legacy-cloud/README.md) preserves original Supabase history, MongoDB content storage and original code/documentation. Archived source uses `.ts.txt` and `.tsx.txt` extensions so Next.js does not compile those endpoints. The original implementation is also retained in [Git history](https://github.com/beginnercodee/Nexium_Jamal_Assign2/tree/779889e6005944107ee336010b16f4dc192f40f6).

Do not restore the original public endpoints or broad database permissions unchanged: a protected cloud deployment requires authentication, per-user authorization, scoped policies, consistent cross-database writes, input validation and rate limits. Database policies and existing records are separate from this portfolio demo and have not been audited here.

## Author and license

Jamal Nadeem · [GitHub](https://github.com/beginnercodee) · [Portfolio](https://jamalnadeem.com/)

Licensed under the [MIT License](LICENSE).

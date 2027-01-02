# template-web

Inventur Labs starter for a website or web app: Next.js (App Router), TypeScript, Tailwind CSS and Supabase, deployed on Vercel.

It carries the conventions our projects share: docs as the project contract, row-level security with a test for every table, configuration that fails loudly, no em dashes in customer-facing copy, and no AI attribution in git.

## Start here

To look at the template itself, or after you made a project from it (then use its own name). New computer? Do [Set up a computer](CONTRIBUTING.md#set-up-a-computer-once) first.

```powershell
gh repo clone Inventur-Labs/template-web
cd template-web
fnm use --install-if-missing
corepack enable
pnpm install
Copy-Item .env.example .env.local
pnpm dev
```

Open http://localhost:3000. You should see the starter page. To sign in or save something, start the local database first with `supabase start` (needs Docker Desktop). The example settings already point at it.

How we work together, and what a merge publishes: [CONTRIBUTING.md](CONTRIBUTING.md).

## Start a project from it

1. On GitHub, click **Use this template**, name the repo, and clone it.
2. Rename the placeholders:

   | Where                  | What to change                                                      |
   | ---------------------- | ------------------------------------------------------------------- |
   | `package.json`         | `name`                                                              |
   | `src/lib/site.ts`      | business name, description, email                                   |
   | `supabase/config.toml` | `project_id`                                                        |
   | `CLAUDE.md`, `docs/`   | every `TODO`                                                        |
   | This README            | replace with the project's own (keep the sections that still apply) |

3. Install and set up the environment:

   ```bash
   pnpm install
   ```

   ```powershell
   Copy-Item .env.example .env.local
   ```

   Put your own project in `.env.local` once you have it, in step 4 (see [Environment variables](#environment-variables)).

4. Create a Supabase project (dev first), then link it and push the migrations:

   ```bash
   supabase link --project-ref <dev-project-ref>
   ```

   ```bash
   supabase db push
   ```

5. In Vercel: **Add New > Project > Import Git Repository**, pick the repo, add the environment variables and deploy. Every push to `main` then deploys to production and every pull request gets a preview.
6. In GitHub: **Settings > Branches**, protect `main` and require the CI checks.

You need Node 24 (see `.nvmrc`; 22 also works), pnpm (`corepack enable` picks the version in `package.json`) and the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started).

## Run it

```bash
pnpm dev
```

Then open http://localhost:3000.

| Command           | What it does                                                            |
| ----------------- | ----------------------------------------------------------------------- |
| `pnpm dev`        | Local development server                                                |
| `pnpm build`      | Production build                                                        |
| `pnpm start`      | Serve the production build                                              |
| `pnpm test`       | Unit tests (Vitest)                                                     |
| `pnpm lint`       | ESLint, zero warnings allowed                                           |
| `pnpm typecheck`  | TypeScript, strict                                                      |
| `pnpm format`     | Prettier (`format:check` only checks)                                   |
| `pnpm check:copy` | Fails on em dashes in user-facing source                                |
| `pnpm check`      | Everything CI checks except the build                                   |
| `pnpm db:types`   | Regenerate `src/lib/supabase/database.types.ts` from the linked project |

Git hooks install with `pnpm install`: the pre-commit hook lints and formats staged files, and the commit-msg hook rejects AI attribution.

## Where things live

| Path                   | What it is                                                                                                                                               |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`             | Pages, layouts and route handlers (App Router)                                                                                                           |
| `src/lib/site.ts`      | Business facts in one place: name, description, contact                                                                                                  |
| `src/lib/env.ts`       | Environment values. Missing ones throw; there are no fallbacks                                                                                           |
| `src/lib/supabase/`    | Clients: `client.ts` (browser), `server.ts` (server, acts as the signed-in person), `admin.ts` (secret key, server only), `session.ts` (session refresh) |
| `src/proxy.ts`         | Refreshes the Supabase session on each request                                                                                                           |
| `src/app/globals.css`  | Tailwind and the design tokens                                                                                                                           |
| `supabase/migrations/` | Every schema change, as SQL                                                                                                                              |
| `supabase/tests/`      | Access-rule tests, one file per table                                                                                                                    |
| `docs/`                | The project contract: requirements, architecture decisions, phase plan, open questions                                                                   |
| `scripts/`             | Repo checks (copy rule, commit messages, database tests)                                                                                                 |
| `CLAUDE.md`            | Standing rules for every Claude Code session                                                                                                             |

UI components: `components.json` is set up for shadcn/ui, so `pnpm dlx shadcn@latest add button` puts components in `src/components/ui/`.

## Environment variables

Copy `.env.example` to `.env.local`. On Vercel, set them under **Project Settings > Environment Variables**, or pull them locally with `vercel env pull .env.local`.

| Variable                                            | Required            | What it is                                                                        |
| --------------------------------------------------- | ------------------- | --------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`                          | Yes                 | Supabase project URL                                                              |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`              | Yes                 | Publishable key (`sb_publishable_...`). Public by design; RLS does the protecting |
| `SUPABASE_SECRET_KEY`                               | Only for admin code | Secret key (`sb_secret_...`). Server only. Bypasses RLS                           |
| `NEXT_PUBLIC_SITE_URL`                              | Yes                 | Canonical address, no trailing slash. Used for metadata, robots and the sitemap   |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`                     | No                  | GA4 measurement ID (`G-...`). Blank turns analytics off                           |
| `NEXT_PUBLIC_SENTRY_DSN`                            | No                  | Sentry address for error reports. Blank turns reporting off                       |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | No                  | Upload source maps during the build. The token is a secret                        |

Use the new Supabase API keys. Leave the legacy `anon` and `service_role` keys disabled.

## Analytics and monitoring

Every project uses the same tools (ADR-002 in `docs/02-ARCHITECTURE.md`). Each one is off until its values are set.

### Setup

1. **Google Analytics:** create a GA4 property for the product with a Web data stream. Put its measurement ID in `NEXT_PUBLIC_GA_MEASUREMENT_ID`, for Production only. In the data stream, open the **Enhanced measurement** settings and turn off **Page changes based on browser history events** (under Page views, advanced settings), **Site search**, **Form interactions** and **File downloads**. The site counts its own page views, without the query string, and these four would count them twice or send addresses and searches past that. Send other events with `track()` from `src/lib/analytics.ts`, using the names listed there. Settle the consent question in `docs/04-OPEN-QUESTIONS.md` before you switch it on.
2. **Sentry:** create a Next.js project. Set `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_ORG`, `SENTRY_PROJECT` and `SENTRY_AUTH_TOKEN` (marked Sensitive) in Vercel. What is sent is decided in `src/lib/monitoring.ts`.
3. **UptimeRobot:** add an HTTP(s) monitor for `https://<domain>/api/health`. It answers 200 when the site and the database both work, and 503 when the database does not. It calls `health_check()` in the database, so push the migrations first. It does not open a page, so add a second monitor for the home page.

## Database

Every schema change is a migration. Never edit the schema in the Supabase dashboard.

```bash
supabase migration new add_orders
```

Every new table needs, in the same pull request: row-level security on, explicit grants, explicit policies, and a test in `supabase/tests/` that tries each operation as each role. `supabase/migrations/20260101000000_profiles.sql` and `supabase/tests/profiles_rls.sql` show the pattern.

To run the access-rule tests locally (needs Docker):

```bash
supabase start
```

```bash
node scripts/test-db.mjs
```

After a schema change, run `pnpm db:types` and commit the result. CI applies every migration to a fresh database and runs the access-rule tests on each pull request.

## Deploying

Vercel's Git integration does it: `main` is production, pull requests get previews. Settings live in Vercel; `next.config.ts` adds the security headers.

## Conventions

- **The docs are the contract.** Read `docs/` before changing behavior. Decisions (ADRs) live in `docs/02-ARCHITECTURE.md`; open questions in `docs/04-OPEN-QUESTIONS.md`.
- **Copy:** no em dashes in anything a customer can read. Use a period, comma or colon.
- **Git:** small commits that say what and why. No AI attribution in commits or pull requests.
- **Secrets:** only in `.env.local` and Vercel. Never commit them.

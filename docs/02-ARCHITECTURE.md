# Architecture

## 1. System overview

TODO: the pieces and how they talk to each other.

## 2. Stack

See the README for versions. Changes to the stack get an ADR below.

### Environments

| Environment | Supabase project | Where it runs |
| --- | --- | --- |
| development | `TODO` | Local, Vercel previews |
| production | `TODO` | Vercel production |

A client must never be able to reach production from a development build. Configuration has no defaults or fallbacks: a missing value fails at startup.

## 3. Architecture decision records

Number them and never reuse a number. When a decision is reversed, mark the old one `(REVISED)` and explain why in place.

### ADR-001: Supabase for database, auth and storage

- **Decision:** Postgres with row-level security on every table is the authorization layer. The browser and app only ever hold the publishable key.
- **Why:** TODO
- **Consequences:** every table needs RLS, grants, policies and a policy test in the same pull request.

### ADR-002: The same analytics and monitoring in every project

- **Decision:** Google Analytics 4 for traffic and conversions, Sentry for errors, UptimeRobot for uptime. PostHog is added only to products with accounts, when there are funnels or retention to measure.
- **Why:** one set of tools and one set of event names across every Inventur Labs project, so reports compare and nobody has to learn a new setup.
- **Optional on purpose:** these are the one exception to "no fallbacks". A blank value means the tool is off, so a new project, a preview and a developer's machine send nothing. Never make the app depend on them.
- **Privacy:** Sentry reports carry the error and where it happened, never cookies, headers, addresses or what someone typed. Analytics events never carry names, emails, phone numbers or health details, and the website sends page addresses and referrers without their query string. Only campaign tags (`utm_*` and Google's ad click ids) stay, because without them Google cannot tell which campaign brought a visitor.
- **Consequences:** turning a tool on in a project means updating its privacy policy first.

## 4. Data model

TODO: tables, what each one is for, and who can read or write it.

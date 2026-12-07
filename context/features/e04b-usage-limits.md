# E04b — Usage Limits

## Status

Completed

## Goals

- **Manual setup first** (§ Manual Setup, step B). Implementation stops there until the developer replies "done"
- **Packages**: `@upstash/ratelimit` and `@upstash/redis`. Check their current API and environment variable names with Context7 before writing code
- **Environment**: `.env.local` gains the Upstash REST URL and token; `.env.example` gains their names
- **Limits module** `src/lib/agent/limits.ts` (`server-only`):
  - the D17 values as named constants (§ Limits)
  - one `checkLimits(visitor)` that runs the checks in order and returns `{ ok: true }` or `{ ok: false, scope: 'minute' | 'day' | 'site' }`
  - the counter store behind a small interface: Upstash when its variables are set; an in-memory store only in development when they are missing. In production without them, the endpoint refuses (`error: limit`), so it never runs unlimited
  - keys carry an environment prefix (`dev:` / `prod:`), so one free database can serve both
- **Visitor id**: the client IP from the request headers Vercel sets (check the bundled Next.js docs and Vercel docs for the right header), hashed with SHA-256 before it is used as a key; the raw IP is never stored or logged
- **Route** `src/app/api/chat/route.ts`: after body validation (the 500-character limit is already there from E04a) and before the model is called, `checkLimits`; on a hit it answers HTTP 429 with `{ type: 'error', reason: 'limit' }` and the model is not called. Only requests that reach the model are counted
- **Docs**: project-overview § Tech Stack gains Upstash; the D17 values recorded in this spec's Notes once tuned
- **Tests** (Vitest, in-memory store, no network): each limit trips at its value and not before; order of checks; minute window resets; site cap counts all visitors; production without store variables refuses; the hash is stable and is not the raw IP

## Limits

| Limit | Value | Constant |
| --- | --- | --- |
| Message length | 500 characters | `MAX_MESSAGE_CHARS` (E04a) |
| Per visitor, per minute | 10 model answers (sliding window) | `VISITOR_PER_MINUTE` |
| Per visitor, per day | 40 model answers (UTC day) | `VISITOR_PER_DAY` |
| Whole site, per day | 1,000 model answers (UTC day), about $0.25–1 | `SITE_PER_DAY` |
| Backstop | Prepaid OpenAI balance, auto-recharge off | — |

## Manual Setup

**Step B — Upstash Redis (stop here and wait for "done").**

1. Sign up or sign in at `https://console.upstash.com` (free plan, no card needed)
2. **Create Database** → Redis → name `portfolio-limits`, the region closest to your Vercel region (Frankfurt `eu-central-1` if unsure), free plan
3. Open the database → **REST API** section → copy the **URL** and the **token** (not the read-only token)
4. Add both to `.env.local` with the variable names this spec settles after the Context7 check (I'll give the exact two lines before you paste)
5. Restart `npm run dev`
6. Reply **"done"**. I then check one request is counted in the database, without printing the token

Phase 33 adds the same variables to Vercel (same database with the `prod:` prefix, or a second one).

## Notes

- Scope: server-side limits only. The client's reaction to a limit (the prewritten answer) is E04c
- Depends on: E04a; D17 (settled in chat: Upstash, moderate limits); § Manual Setup step B
- Constraints: Hard Constraint 10 (store token server-only); no personal data stored beyond a hashed IP that expires with its window
- Verification:
  - `npm test`, `npm run lint`, `npm run build`
  - with `curl`, send 11 requests in a minute: the 11th gets 429 and `error: limit`, and the model is not called (no OpenAI usage for it)
  - lower `SITE_PER_DAY` locally to 2 for one check, then restore it
  - the Upstash data browser shows prefixed, hashed keys only
- **Deviations recorded during implementation**:
  - Step B: the database is named `ai-chat-portfolio-limits` (developer's choice), eviction off. Variables: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (Context7, `Redis.fromEnv`)
  - D17 values kept as specced: 10/minute (sliding), 40/day and 1,000/day for the site (fixed windows, reset at 00:00 UTC)
  - Visitor IP: `x-vercel-forwarded-for`, then `x-real-ip`, then the first `x-forwarded-for` address (Vercel overwrites them); no header → one shared `unknown` visitor. Read directly, without adding `@vercel/functions`
  - The hash is SHA-256 of the IP with an app prefix (`ai-chat-portfolio:`), not of the bare IP
  - A fourth refusal, `store`: no store in production, a store error, or a store timeout (3 s; the library would let the request pass) all answer 429 `error: limit` and are logged
  - The OpenAI variables are checked before the limits, so a missing key never uses quota
  - Key prefix comes from `VERCEL_ENV` (`prod` only on the production deployment); the in-memory store is used only when `NODE_ENV` isn't `production`
  - Counting: a visitor check that passes counts even if a later check refuses; the site counter only counts requests that passed both visitor checks
  - Off Vercel (local), a client-sent `x-real-ip` is trusted; on Vercel it is overwritten
  - Not done: the request body size cap suggested in E04a's review (not approved as a goal)

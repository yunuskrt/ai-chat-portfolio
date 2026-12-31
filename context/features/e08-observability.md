# E08 — Observability

## Status

Completed

## Goals

Today a broken live chat is silent: visitors get prewritten answers, the endpoint still returns 200, and Vercel's free plan keeps logs for one hour. After E08 the developer gets an email when the live chat fails, and can see how each typed question ended.

1. **One outcome per typed question** (`src/lib/agent/outcome.ts`, pure): follows an answer's events and builds one record when it ends, using § Outcomes.
   - Fields: `outcome`, `reason`, `locale`, `ms`, `firstEventMs`, `rounds`, `inputTokens`, `cachedTokens`, `outputTokens`
   - `runAgent` reports the token usage of each model round; the record adds them up
2. **Outcome log**: `src/app/api/chat/route.ts` writes the record as one JSON line starting with `[api/chat]`, through `console.info`. It replaces the separate error lines, so each question gives exactly one line. The ESLint exception for `src/app/api/` also allows `info`.
3. **Safe reasons**: `describeError` returns only text we wrote or a code:
   - OpenAI errors: status and code, as today
   - our own errors (a small `AgentError` class): their message
   - anything else, such as a store library error: its class name only, never its message, which can repeat an address or a key
4. **Error alerts** (`src/lib/agent/alerts.ts`, `server-only`): sends the outcomes marked "Alert" in § Outcomes to Sentry, following § What Sentry receives.
   - Runs in Next.js `after()`, so a visitor never waits for it, and waits at most 2 seconds
   - Never throws: a failed alert changes nothing for the visitor
   - The same alert is sent at most once every 10 minutes per server instance, so an outage or a bot can't use up the free quota
   - No `SENTRY_DSN` means no alerts and no error
5. **Uncaught server errors** (`src/instrumentation.ts`): `onRequestError` sends an alert with the error's class name, digest and route pattern (`/[locale]`). Never the real address, headers or message.
6. **Speed Insights**: `<SpeedInsights />` from `@vercel/speed-insights/next` beside `<Analytics />` in `src/app/[locale]/layout.tsx`.
7. **Environment**: `SENTRY_DSN` is optional, must be an `https` address, and is read in `src/lib/agent/env.ts`. Its name goes into `.env.example` and `README.md`.
8. **Docs**: `project-overview.md` (tech stack, architecture, Hard Constraint 10) and `coding-standards.md` (Boundaries: the one outside service the server reports to; Security: the new variable and what logs and alerts may hold).
9. **Tests** (Vitest, no network):
   - every row of § Outcomes, including an answer that arrives too late, an empty reply and a visitor who leaves
   - tokens added across rounds
   - which outcomes alert, and the 10-minute limit
   - `describeError` for OpenAI, own and unknown errors
   - **privacy**: the real Sentry client with a fake transport. With a visitor's question, an IP, a key and a store password present in the request and error, none of them appears in the sent data or the log line

## Outcomes

| Outcome    | When                                                                 | `reason`              | Alert |
| ---------- | -------------------------------------------------------------------- | --------------------- | ----- |
| `answered` | The model finished with text                                         | —                     | No    |
| `failed`   | Model error, empty reply, or a missing key or model name             | From `describeError`  | Yes   |
| `late`     | No first event within `MODEL_FIRST_EVENT_MS` (15 s)                  | `no first event`      | Yes   |
| `limited`  | The counter store is down or missing                                 | `store`               | Yes   |
| `limited`  | The site's daily limit is used up                                    | `site`                | Yes   |
| `limited`  | One visitor reached their own limit                                  | `minute` or `day`     | No    |
| `left`     | The visitor closed the page or switched language during the answer   | —                     | No    |

- `late` exists because the browser gives up after 15 seconds and shows the prewritten answer. To the server that looks like a visitor who left, so a slow model would otherwise stay hidden.
- A malformed request (400) is not logged or alerted: the site never sends one, so it is only bots.

## What Sentry receives

Sentry's defaults collect request bodies, cookies, IP addresses and AI prompts, which here are visitors' questions. So nothing is collected automatically, and every alert is built by hand:

- **SDK**: `@sentry/node`, not `@sentry/nextjs`. No browser code, build plugin, source maps, tracing or session replay.
- **Settings**: `defaultIntegrations: false`, every `dataCollection` option off, no breadcrumbs, and a fixed `serverName` (the default is the computer's own name).
- **Each alert holds only**: a fixed title and the reason ("Live chat failed: OpenAI 401 invalid_api_key"), the outcome, the language, the environment (production, preview or development) and the time.
- **Grouping**: by outcome and reason, so one outage is one issue and not hundreds.

## Manual steps for the developer

Implementation stops here and guides these one at a time, after everything else is built and tested:

1. Create a free account at sentry.io. For **Data Storage Location** choose **EU**: it can't be changed later.
2. Create one project with the platform **Node.js**, keep the option to be alerted on high priority issues, and skip the setup code it shows.
3. Copy the project's DSN into `.env.local` as `SENTRY_DSN=…`. Never paste it in the chat.
4. The AI triggers a real failure (see Verification). Confirm the email arrives and holds nothing private.
5. Remove the DSN from `.env.local` again, so development errors don't send emails.

In Phase 33: add `SENTRY_DSN` on Vercel, turn on Speed Insights there, and confirm one alert from the deployed site.

## Out of Scope

- Browser error tracking, session replay, tracing and log drains
- A dashboard or statistics page on the site
- Storing questions or answers anywhere
- The uptime check and Search Console (Phase 33)
- Spending alerts: OpenAI's own dashboard, with auto-recharge off (Phase 33)

## Notes

- Scope: one spec, as the log, the alerts and their tests share one record. No visible text, so nothing to translate, and no visual change.
- Depends on: E04 (the endpoint and its limits).
- New dependencies: `@sentry/node` and `@vercel/speed-insights`.
- Constraints:
  - Hard Constraints 1 and 10: content stays local, the endpoint stays the only backend, and the DSN lives only in server environment variables
  - Vercel's free plan keeps logs for one hour, so the email is the lasting signal and the log is for a closer look
  - An issue in Sentry emails when it is new or comes back after being resolved. After fixing an outage, mark it resolved, or the next one may stay quiet
  - Speed Insights is free up to 10,000 events per 30 days, then pauses. It reports page addresses and speed, never chat text
- Verification:
  - `npm run lint`, `npm test` and `npm run build` pass, and the page HTML differs only by Speed Insights
  - No Sentry code in the browser bundle (search `.next/static`)
  - Production build on another port, with real requests: a normal question logs `answered` with tokens; a wrong OpenAI key logs `failed`; an unreachable store logs `limited` with `store`; closing the page during an answer logs `left`. In the two failure cases the visitor still gets the prewritten answer
  - The wrong key and store address are set only for that test server, never in `.env.local`
  - With the DSN in place, the wrong key test sends one email, and repeating it within 10 minutes sends no second alert
  - With no DSN, everything works and nothing is sent
- **Deviations recorded during implementation:**
  - `@sentry/node` was not added. It brings Sentry's build tools and OpenTelemetry, with packages that have known vulnerabilities, to send one small message. `alerts.ts` posts Sentry's documented envelope with `fetch` instead, matched against what the SDK sends. Nothing can be collected by default, so the SDK settings in § What Sentry receives no longer apply; the content of an alert is as written. The only new dependency is `@vercel/speed-insights`
  - `late` counts from 13 s of silence, not 15 (`LATE_MARGIN_MS`): the browser's timer starts before the server's, so it always gives up a little earlier than the server measures
  - The reason for a store failure also names its cause when there is one, such as `store: UpstashError`
  - Found on the way: a counter store that timed out was reported as the visitor's own limit, so it would have sent no alert. It now counts as `store`
  - The privacy test runs the real endpoint with every network call faked, instead of the Sentry client with a fake transport
  - Found in the review: a hanging model ran for 40.7 s (20 s and one retry), but Vercel stops the endpoint after 30, before anything is logged or sent. `runAgent` now ends every answer after 24 s (`ANSWER_TIMEOUT_MS`): silence is `late`, an answer that stops halfway is `failed` with `answer timeout`
  - On Vercel the endpoint isn't told when a visitor leaves unless `supportsCancellation` is on, and turning it on can end the function before it reports. It stays off, so there an abandoned answer usually finishes and logs `answered`. To check in Phase 33
  - Manual steps 1–5 done on 2026-12-31: Sentry project in the EU, one real failure (wrong OpenAI key) accepted by Sentry, the repeat within 10 minutes held back, the email received, the issue resolved, the DSN removed from `.env.local`

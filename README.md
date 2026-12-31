# AI Chat Portfolio

Ask my portfolio anything. In English, Turkish and French, in light and dark.

A copilot-style portfolio workspace built with Next.js: chat on one side, artifacts on the other.

Typed questions are answered by an OpenAI model through one endpoint, `POST /api/chat`, only from the content in `src/content/`. Suggestion chips and slash commands use prewritten answers, which also step in when the model fails or a usage limit is reached. Every page is static, and the endpoint is the only backend.

## Environment variables

Copy `.env.example` to `.env.local` and fill it in. All of them are server-only: never commit their values or prefix them with `NEXT_PUBLIC_`.

| Variable                   | Purpose                                                              |
| -------------------------- | -------------------------------------------------------------------- |
| `OPENAI_API_KEY`           | Calls the model                                                      |
| `OPENAI_MODEL`             | Model name                                                           |
| `UPSTASH_REDIS_REST_URL`   | Usage limit counters (in-memory in development without it)           |
| `UPSTASH_REDIS_REST_TOKEN` | Token for the counter store                                          |
| `SENTRY_DSN`               | Error alerts by email through Sentry (optional; empty sends nothing) |

## Commands

The dev server runs at http://localhost:3000.

| Task              | Command                |
| ----------------- | ---------------------- |
| Dev server        | `npm run dev`          |
| Build             | `npm run build`        |
| Production server | `npm run start`        |
| Lint              | `npm run lint`         |
| Format            | `npm run format`       |
| Format check      | `npm run format:check` |
| Test              | `npm test`             |
| E2E tests         | `npm run e2e`          |
| E2E without build | `npm run e2e:only`     |
| Live model check  | `npm run e2e:live`     |

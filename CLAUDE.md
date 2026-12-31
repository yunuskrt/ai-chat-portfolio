# AI Chat Portfolio

Ask my portfolio anything. In English, Turkish and French, in light and dark.

## Architecture

One repository, one Next.js app, one endpoint:

| Part    | Stack                          | Role                                                                    | Deploys to           |
| ------- | ------------------------------ | ----------------------------------------------------------------------- | -------------------- |
| Web app | Next.js (App Router), Tailwind | Copilot-style workspace: chat on one side, artifacts on the other       | Vercel (D04)         |
| Content | JSON in `src/content/`         | Every portfolio fact and every prewritten chat answer, in EN, TR and FR | Bundled with the app |
| UI copy | `messages/{en,tr,fr}.json`     | Buttons, labels, empty states (next-intl)                               | Bundled with the app |

The only runtime backend is **one endpoint, `POST /api/chat`**: it calls the model (OpenAI, D15) for typed questions and answers only from `src/content/` through tools (E04). Chips and slash commands keep their prewritten answers, and the client matcher answers when the model fails or a limit hits (D16). There is no database of content; all content lives in `src/content/` so it can be updated without touching components.

Routes are locale-prefixed (`/en` default, `/tr`, `/fr`); light and dark follow the system with a header toggle.

## Context Files

Read the following to get the full context of the project:

- @context/project-overview.md
- @context/coding-standards.md
- @context/ai-interaction.md
- @context/current-feature.md
- @context/theme.md
- @AGENTS.md

@context/todo.md is for developer-side use. **Do not modify the project context based on this file.**

## Commands

Dev server runs at http://localhost:3000.

- **Dev server**: `npm run dev`
- **Build**: `npm run build`
- **Production server**: `npm run start`
- **Lint**: `npm run lint`
- **Test**: `npm test` (added in Phase 01)
- **E2E tests**: `npm run e2e` (builds, then runs Playwright on port 3100); `npm run e2e:only` skips the build
- **Live model check**: `npm run e2e:live` asks the real model 12 questions once each. It uses paid tokens: run it only when asked, never in a loop or in the background
- **Deployed site check**: `npm run e2e:site` checks the live site after a deployment, on the deployed commit. It asks the model nothing; `SITE_CHECK_URL` points it at another address

**IMPORTANT:** Be careful about all of below while implementation:

- **Do not add 'co-authored by Claude'** statement to any commit messages
- `current-feature.md` holds only the feature in progress; it keeps no history
- Completed work is recorded in `todo.md`, and only by the `/todo` and `/feature` skills
- Do not edit todo.md file unless you told so via prompt or skill
- No portfolio fact or chat answer is hardcoded in a component; it comes from `src/content/`
- No runtime backend, database or LLM call beyond the chat endpoint (`src/app/api/chat/`, `src/lib/agent/`) unless the spec is changed first
- Secrets (model key, store token) only in server env vars, read by `server-only` modules; never `NEXT_PUBLIC_`, never committed
- Every visible text exists in EN, TR and FR; never add text in one language only
- Check every UI change in light and dark

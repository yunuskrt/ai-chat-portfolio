# AI Chat Portfolio

Ask my portfolio anything. In English, Turkish and French, in light and dark.

## Architecture

One repository, one Next.js app, no backend:

| Part    | Stack                          | Role                                                                    | Deploys to           |
| ------- | ------------------------------ | ----------------------------------------------------------------------- | -------------------- |
| Web app | Next.js (App Router), Tailwind | Copilot-style workspace: chat on one side, artifacts on the other       | Vercel (D04)         |
| Content | JSON in `src/content/`         | Every portfolio fact and every prewritten chat answer, in EN, TR and FR | Bundled with the app |
| UI copy | `messages/{en,tr,fr}.json`     | Buttons, labels, empty states (next-intl)                               | Bundled with the app |

There is **no server, database or LLM call at runtime**. Answers are prewritten and matched on the client. All content lives in `src/content/` so it can be updated without touching components. A real LLM mode is planned as extra feature E04 (`context/todo.md` § Extra Features); it changes this only once its spec is approved.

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

**IMPORTANT:** Be careful about all of below while implementation:

- **Do not add 'co-authored by Claude'** statement to any commit messages
- `current-feature.md` holds only the feature in progress; it keeps no history
- Completed work is recorded in `todo.md`, and only by the `/todo` and `/feature` skills
- Do not edit todo.md file unless you told so via prompt or skill
- No portfolio fact or chat answer is hardcoded in a component; it comes from `src/content/`
- No backend, database or LLM call at runtime unless the spec is changed first
- Every visible text exists in EN, TR and FR; never add text in one language only
- Check every UI change in light and dark

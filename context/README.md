# Context

These are the context files referenced by the `CLAUDE.md` file. The five files listed first are loaded into the AI's memory on startup, along with `AGENTS.md` from the repo root. Everything else is fed to the AI on demand via commands like `/feature` and `/todo`.

Loaded on startup:

- `project-overview.md` - Full project spec including features, data models, tech stack, architecture and UI/UX
- `coding-standards.md` - Code conventions, patterns and rules for the AI to follow
- `ai-interaction.md` - Workflow and communication guidelines for working with the AI
- `current-feature.md` - Living document for the feature currently being worked on. It holds no history; completed work is recorded in `todo.md`
- `theme.md` - Visual direction, layout conventions, motion rules and a behaviour reference for every screen state

Read on demand:

- `todo.md` - Ordered roadmap of build phases, completed work and open decisions, used with the `/todo` command
- `docs/` - Reference documentation and manual-testing guides (`/feature manual` writes here). Design references: `mockup-v2-ai-copilot.html` and `wireframe-ai-copilot.html` (see `theme.md` § Scope for how to use them)
- `features/` - Feature spec files used with the `/feature` command, written by `/todo spec`. A spec may reference other project files (context docs, screenshots, existing source) where that helps; references are optional and decided per spec when it is written
- `fixes/` - Fix spec files used with `/feature load`, shaped like `features/`. They reshape or correct screens already built, outside the `todo.md` phases
- `screenshots/` - Reference screenshots for the UI, one folder per section, with your notes in `screenshots/notes.md`

Outside this folder, `AGENTS.md` in the repo root points the AI at the bundled Next.js docs, so it avoids deprecated APIs. Portfolio content itself is not context: it lives in `src/content/`.

# Spec Action

Turns a phase into one or more ready-to-implement spec files in `context/features/`.
Writes only spec files — never implements the phase, never edits todo.md.

Usage: `/todo spec` (current phase) or `/todo spec <phase-number|E-id>` (`/todo spec 31`, `/todo spec E01`).

## Selecting the phase

1. If a phase number was given, use that line in todo.md
   - Not found → error and show the valid range
   - Already `- [x]` → say it's complete and ask whether to spec it anyway before writing anything
2. If no number was given, use the current phase (first `- [ ]` line)
   - If no `- [ ]` line is left, report "All phases complete" and stop
3. If the phase line carries a 🟡 marker, run the `/todo remaining` inspection first and scope the specs to what's actually left, noting the already-done parts under Notes
4. If the phase has a `→ needs` open decision that is not settled in § Open Decisions, ask it first with `AskUserQuestion` (question and options in English and Turkish, recommended option first). Do not pick one silently

## Manual phases

A `(manual)` phase becomes **one** spec that is a checklist for the developer, not code:

- `## Goals`: each thing the developer must provide, with where it goes (e.g. `context/screenshots/chat/`, `src/content/portfolio.json`, `public/cv.pdf`) and the format expected
- `## Verification`: what the AI checks once it is in place (files present, content validates, decision recorded)
- Decisions it settles are listed under `## Open Questions` with their options

## Deciding one spec or several

Break the phase into concrete deliverables (content schema, lib modules, hooks, routes, components, tests). Split into multiple specs when any of these hold:

- Deliverables span layers that are separately buildable and verifiable (e.g. pure logic in `src/lib/chat/` + UI that uses it)
- A later deliverable only makes sense once an earlier one exists (a real dependency, not just a preference)
- More than roughly 8 deliverables, or the work clearly exceeds one focused branch/commit
- Distinct verification stories — one part is proven by `npm test`, another only in the browser

Keep it as one spec when the deliverables are a single coherent unit built and verified together. Prefer fewer specs; do not split just to produce more files. Two to four specs is the normal ceiling for a phase — if it looks like more, say so and ask before writing.

Each spec must be independently implementable in order, and each must end in a state where `npm run build` passes.

## File naming

`context/features/phase-<NN>-<kebab-title>.md` for a single spec, e.g. `phase-12-split-workspace-layout.md`.
Split specs get a letter suffix in build order: `phase-25a-agent-steps.md`, `phase-25b-reply-streaming.md`.
Extra features use `e<NN>` in place of `phase-<NN>`: `e01-project-questions.md`, `e04a-…`, `e04b-…`; their H1 is `# E<NN><letter?> — <Title>`.
If a target file already exists, show what would change and ask before overwriting.

## Spec file structure

**Do not mirror `context/current-feature.md` mechanically.** Shape each spec to what that phase actually needs. The skeleton below is a reference, not a template:

- **Add sections** when the phase calls for them, e.g. `## Content` for content fields used, `## States` for a component's state table, `## Open Questions` for decisions to settle before building, `## Out of Scope` when the boundary is easy to cross
- **Remove or merge sections** that would be empty or filler; e.g. fold a one-line dependency into Notes instead of giving it its own block
- **Keep `## Status`, `## Goals` and `## Notes`.** The `/feature` workflow reads and writes them, and deviations are recorded under `## Notes` per `context/ai-interaction.md`
- **No `## History` section.** History is recorded in `todo.md` by `/feature complete`
- Extra sections go between `## Goals` and `## Notes`, ordered however reads best for that phase

Reference skeleton:

```markdown
# Phase <NN><letter?> — <Title>

## Status

Not Started

## Goals

- <deliverable — concrete file paths, content fields, routes, or components>
- <one bullet per deliverable, in build order>

## Notes

- Scope: <what this spec covers, and for split specs what it explicitly does not>
- Depends on: <previous spec or phase, or "none">
- Constraints: <the hard constraints and coding standards that actually bite here>
- Verification: <how to prove it works — `npm test`, `npm run build`, what to click at 375px and 1280px>
```

- Goals bullets are deliverables, not narration; name real paths (`src/lib/chat/matcher.ts`, `src/components/chat/Composer.tsx`)
- Carry over the relevant hard constraints from `context/project-overview.md`, the states from `context/theme.md` and the rules from `context/coding-standards.md` that apply to this phase; do not restate the whole standard
- Any phase that adds visible text lists the `messages/` keys or content fields it adds, in EN, TR and FR; any UI phase includes light and dark in its Verification
- **Referencing project files is optional — decide per spec.** Point to an existing file (a context doc section, a screenshot in `context/screenshots/`, a source file the phase extends or mirrors) when it anchors a decision or saves restating detail; leave references out when the spec reads complete without them. Use repo-relative paths, and never add a reference just to have one

## Reporting

Report the files created, one line each with its scope, the intended build order, and remind that implementation starts with `/feature load <spec>` per the workflow in `context/ai-interaction.md`.

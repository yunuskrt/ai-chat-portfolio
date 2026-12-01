# AI Interaction Guidelines

## Communication

- Be concise and direct; keep answers short and clear without leaving out anything important
- Explain non-obvious decisions briefly
- Whenever I ask you to explain or recommend something, answer in both **English and Turkish**
- When you give extensive implementation steps, put them in a structured Markdown implementation guide
- If a request is ambiguous or open to several readings, use `AskUserQuestion` before proceeding. Write every question and every option in both English and Turkish
- Ask before large refactors or architectural changes
- Don't add features not in the project spec
- Never delete files without clarification

## Workflow

This is the common workflow that we will use for every single feature/fix:

1. **Document** - Document the feature in @context/current-feature.md (`/todo spec` → `/feature load`).
2. **Branch** - Create new branch for feature, fix, etc (`/feature start`)
3. **Implement** - Implement the feature/fix that I create in @context/current-feature.md
4. **Test** - Verify it actually works, then run the build and fix any errors:
   - **logic** (reducer, matcher, content schemas, helpers) — `npm test`
   - **UI** — click it in the browser at 375px and 1280px, in light and dark, and once with reduced motion
   - **languages** — check it in English and at least one of Turkish or French (all three when the feature adds or changes text)
   - **build** — `npm run lint` and `npm run build` pass
5. **Iterate** - Iterate and change things if needed
6. **Commit** - Only after build passes and everything works
7. **Merge** - Merge to main
8. **Delete Branch** - Delete branch after merge
9. **Review** - Review AI-generated code periodically and on demand (agents in `.claude/agents/`).
10. **Record** - `/feature complete` resets @context/current-feature.md and records the work in @context/todo.md (phase checked off, or a fix line added). `current-feature.md` keeps no history.

Do NOT commit without permission and until the build passes. If build fails, fix the issues first.

### Manual Phases

Some phases in `todo.md` are marked `(manual)`: they need something only I can provide (screenshots, real content, a decision, a DNS change). For those, produce a short checklist of what I need to do and where to put it, wait for me, then verify the result. Never fake the missing input with placeholders unless I ask.

### Specs Track Reality

A spec is a record of what was built, not only a plan for it. **Whenever implementation, review or testing departs from the spec, update the spec file in `context/features/` or `context/fixes/` — and `current-feature.md` while it holds that spec — in the same turn the deviation is made.** Never leave the spec describing something that was not built.

This covers:

- A goal implemented differently than written, or solved by a different mechanism
- A goal dropped, deferred to a later phase, or added because the phase was unbuildable without it
- A dependency, version or tool swapped for another, and why
- A tuned value the spec asked to have recorded — breakpoints, timings, limits
- A constraint that turned out to conflict with another, and which one won
- An open decision settled while building (also update its row in `todo.md` § Open Decisions only when I confirm it)

Record it as a short bullet under `## Notes`, headed **Deviations recorded during implementation**, naming what changed and the reason in one line. A deviation is not a failure — an unrecorded one is, because the next phase reads the spec and not the diff.

Do not rewrite the original goals to match what happened. The goal stays as written and the deviation sits beside it, so the gap between intent and outcome stays visible.

### Content Changes

- Portfolio facts and chat answers change in `src/content/`, never in components. UI copy changes in `messages/`.
- **Every text change lands in EN, TR and FR in the same feature.** If you draft a translation, say so in the summary so I can review it; never leave one language behind or copy English into it.
- A change to a content field's shape is a schema change: update the Zod schema, the content file and every reader in the same feature.
- When a screen looks wrong because of the data, fix the data, not the component.

## Branching

We will create a new branch for every feature/fix. Name branch **feature/[feature]** or **fix/[fix]**, etc. Ask to delete the branch once merged.

## Commits

- Ask before committing (don't auto-commit)
- Use conventional commit messages (feat:, fix:, chore:, etc.)
- Keep commits focused (one feature/fix per commit)
- Never put "Generated With Claude" or a "Co-Authored-By: Claude" line in the commit messages

## When Stuck

- If something isn't working after 2-3 attempts, stop and explain the issue
- Don't keep trying random fixes
- Ask for clarification if requirements are unclear

## Code Changes

- Make minimal changes to accomplish the task
- Don't refactor unrelated code unless asked
- Don't add "nice to have" features
- Preserve existing patterns in the codebase

## Code Review

Review AI-generated code periodically, especially for:

- Security (user text rendered as HTML, unsafe links, secrets)
- Performance (unnecessary client components, re-renders while streaming, large bundles)
- Logic errors (edge cases in matching, tab closing, busy state)
- Accessibility (focus, live regions, keyboard paths)
- Patterns (matches existing codebase and `coding-standards.md`?)

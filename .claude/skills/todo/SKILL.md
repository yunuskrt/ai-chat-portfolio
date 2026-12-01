---
name: todo
description: Manage the AI Chat Portfolio build-phase todo list in context/todo.md - current, done, remaining, list or spec
argument-hint: current|done|remaining|list <phase-number>|spec [phase-number]
---

# Todo Phase Workflow

Tracks progress through the phased build plan. `todo.md` is also the project's history: completed phases and fixes stay checked at the top.

## Working Files

@context/todo.md — the ordered phase checklist (source of truth for progress and history)
@context/features/ — generated per-phase spec files, shaped like `context/current-feature.md`

### File Structure

todo.md groups phases under `## Part N — …` headings, followed by `## Open Decisions` (a table) and `## Deferred` (plain bullets). **Only Phase and Fix lines are checkboxes.** Every checkbox line looks like:

```text
- [ ] **Phase NN — Title**: short description.
- [ ] **Phase NN — Title (manual)**: short description.
- [ ] 🟡 **Phase NN — Title**: short description. — partially done: <what's left>
- [x] **Fix — Title**: one-line summary of what changed.
```

- `- [ ]` = not started, `- [ ] 🟡` = partially implemented, `- [x]` = complete
- **Never put anything but a space or `x` inside the brackets.** GitHub-flavored Markdown only recognizes `[ ]`, `[x]` and `[X]` — any other character stops the line rendering as a checkbox. Partial state is the 🟡 marker after the box, never `[~]` or `[-]`.
- The 🟡 marker is optionally followed by a short ` — partially done: ...` note at the end of the line. `/todo remaining` keeps both in sync; you can also set them by hand.
- **Line order = build order.** Completed lines (phases and fixes) sit before every incomplete line, in the order they were finished; incomplete phases follow. A 🟡 phase is still incomplete and stays with the incomplete lines. Part headings are labels and never reorder lines.
- **Current phase** = the first `- [ ]` line in the file.
- **`(manual)` phases** need the developer's input (screenshots, content, decisions, DNS). They are specced as a checklist, not code.
- `→ needs <ID>` names a dependency: an earlier phase number or an open decision (`D01`…). An unresolved decision blocks the phase that needs it.
- **Fix lines** are added only by `/feature complete`; summaries stay at most 75 characters.

## Task

Execute the requested action: $ARGUMENTS

| Action      | Description                                                                                                                                  |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `current`   | Report the current phase                                                                                                                     |
| `done`      | Mark the current phase complete                                                                                                              |
| `remaining` | List what's still unimplemented in the current phase, refresh its 🟡 marker                                                                  |
| `list <N>`  | Promote phase N to be the next phase, reorder the rest                                                                                       |
| `spec [N]`  | Write phase N (default: current phase) into one or more spec files in `context/features/`, splitting it if it's too big for a single feature |

See [actions/](actions/) for detailed instructions.

If no action provided, explain the available options.

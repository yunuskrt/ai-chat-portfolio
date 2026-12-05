# Complete Action

1. Confirm the build passes (`npm run lint`, `npm run build`, `npm test`). If not, stop and report
2. Record the work in `context/todo.md` (this is the only history):
   - **Phase or extra spec** (`context/features/phase-NN…` or `context/features/eNN…`):
     - Single spec, or the last letter of a split phase → run `/todo done` logic for that phase
     - A split spec with later letters still open (e.g. `13a` of `13a`/`13b`) → leave the box unchecked, set ` 🟡 ` and ` — partially done: <specs left>` on the phase line
   - **Fix spec** (`context/fixes/…`) or inline feature → insert one line directly after the last `- [x]` line:
     `- [x] **Fix — <Title>**: <summary of what changed>` (summary at most 75 characters)
3. Set the spec file's `## Status` to `Completed` (the spec keeps its Notes and deviations)
4. Reset current-feature.md to the empty template:
   - Change H1 back to `# Current Feature`
   - Status `Not Started`, clear Goals and Notes (keep placeholder comments), remove extra sections
   - Never add a History section
5. Ask before committing, then stage all changes and commit with a conventional message (no co-author or "Generated with Claude" line)
6. Switch to main and merge the feature branch (no push yet)
7. Delete the local feature branch (ask first)
8. Push main to origin ONCE (single push with all changes)
9. If feature branch was previously pushed, delete it from origin
10. Report what was recorded in todo.md and the new current phase

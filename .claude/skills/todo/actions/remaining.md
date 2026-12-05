# Remaining Action

1. Read todo.md and find the current phase (first `- [ ]` line)
2. Break that phase into concrete deliverables (files, content fields, routes, components, hooks, tests). If a spec for it exists in `context/features/`, use its Goals
   - For a `(manual)` phase, the deliverables are what the developer must provide (screenshots, notes, content, a confirmed decision)
3. Inspect the codebase (and `context/screenshots/`, `src/content/`, `public/` where relevant) to see which deliverables already exist and work
4. Report each deliverable as:
   - ✅ Done
   - 🟡 Partial — say what's missing
   - ❌ Not started
5. Update that line's partial marker to match what you found — the only write this action makes:
   - Some deliverables done, some not → ensure the line reads `- [ ] 🟡 **Phase NN — ...` (or `- [ ] 🟡 **ENN — ...`) and set its trailing note to ` — partially done: <one line on what's left>`
   - Nothing started → strip any 🟡 and trailing partial note, leaving a plain `- [ ]` line
   - Everything done → leave the line as-is and say it's ready for `/todo done`; do not check the box here
   - Keep the brackets as `- [ ]` in every case
6. Finish with the shortest path to close out the phase — ordered, actionable steps
7. Do not implement anything — this is a status check, not a build step

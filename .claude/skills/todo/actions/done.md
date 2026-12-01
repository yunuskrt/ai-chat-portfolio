# Done Action

1. Read todo.md and find the current phase (first `- [ ]` line, with or without a 🟡 marker)
2. If no `- [ ]` line is left, report "All phases complete" and stop
3. Run `/todo remaining` logic first — confirm nothing in the phase is still unimplemented
   - For a `(manual)` phase, confirm each checklist item the developer had to provide is in place
   - If gaps remain, list them and ask whether to mark complete anyway; do not check the box without an answer
4. Change that line's `- [ ]` to `- [x]`, leaving its text and phase number untouched
5. Strip the 🟡 marker and any trailing ` — partially done: ...` note — a completed phase carries neither
6. Keep completed lines contiguous at the top — if the newly completed line has any `- [ ]` lines above it, move it up to sit directly after the last completed line (moving across Part headings if needed)
7. Report the phase just completed, the new current phase, and updated `X/Y` progress

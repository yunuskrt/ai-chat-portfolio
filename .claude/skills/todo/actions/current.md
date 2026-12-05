# Current Action

1. Read todo.md and find the first `- [ ]` line — that is the current phase
2. If no `- [ ]` line is left, report "All phases complete" and stop
3. Report:
   - Phase number and title, and whether it is a `(manual)` phase
   - Whether it's not started or 🟡 partially implemented — if partial, quote its trailing note and point at `/todo remaining` for the breakdown
   - The one-line description from todo.md
   - Any `→ needs` dependency, and whether each is met (phase checked, or decision settled in § Open Decisions)
   - Progress: `X/Y phases complete` and `X/Y extras complete` (count Phase and Extra lines separately, never Fix lines)
4. Do not modify any file

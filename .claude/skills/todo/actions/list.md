# List Action

Reprioritizes the build order by pulling a phase to the front of the queue.

Requires a phase number or an `E` id, e.g. `/todo list 13` or `/todo list E02`.

1. If no phase number was given, error: "Usage: /todo list <phase-number|E-id>"
2. Read todo.md and find the line for that phase number
   - Not found → error and show the valid range
   - Already `- [x]` → report it's already complete, change nothing
3. If the phase has an unmet `→ needs` dependency, warn and ask before continuing
4. If the phase currently at the front of the incomplete section is marked 🟡, warn that promoting phase N parks work already in progress, and ask before continuing
5. Move that line so it sits directly after the last `- [x]` line — i.e. it becomes the first incomplete line, the new current phase
   - If nothing is complete yet, it goes to the top of the first Part
6. Keep every other incomplete phase in its existing relative order, shifted down to fill the gap
7. Carry each moved line's 🟡 marker and trailing note along unchanged — reordering never changes a phase's implementation state
8. Report the new order of incomplete phases and which phase is now current

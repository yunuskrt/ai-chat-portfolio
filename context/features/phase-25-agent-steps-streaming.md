# Phase 25 — Agent Steps & Streaming

## Status

Completed

## Goals

- **`src/lib/chat/steps.ts`**: pure helpers for the step timeline:
  - `stepStatus(index, message)` returns `'done' | 'running' | 'waiting'`:
    - `done` when `index < stepsDone`
    - `running` when `index === stepsDone` and the message is at `steps`
    - otherwise `waiting`
    - once the message is past `steps`, every step is `done`
  - `formatStep({ tool, arg })` returns `{ fn, arg }` for display. An argument with a dot (a file such as `projects.json`) stays bare and anything else is quoted, as in the design: `search_knowledge("projects")`, `read(projects.json)`, `rank("featured")`, `render(projects.tsx)`
- **`src/lib/chat/timing.ts`**: shown durations come from the same schedule the hook plays, so the numbers on screen match the wait:
  - `stepDurations(stepCount)` returns each step's dwell in ms, taken from the existing fixed cycle. `stepTicks` uses it, so there is one source
  - `stepsTotalMs(stepCount)` is their sum, used in "Used N tools · X.Xs". For `projects` (four steps): 320 + 450 + 270 + 390 = 1430 ms, shown as 1.4s
  - Tune the constants in the browser (theme.md § Motion: dwell 250–500ms, word interval 28ms, reply cap about 1.6s, fallback about 300ms). Keep them unless something reads wrong, and record any change under Notes
- **Steps block** in `src/components/chat/message-stream/assistant-message/`. The look comes from `context/screenshots/claude-design/specs/component-specs-light-02.png` (StepRow) and `-03.png` (StepsBlock), and screens D02, D03, M02 and M03:
  - `StepsBlock.tsx`: rendered by `AssistantMessage` before the reply, only for intent answers (the intro and the fallback have no steps). It holds a local open/closed state:

    | Message phase | Header                                               | Rows                         |
    | ------------- | ---------------------------------------------------- | ---------------------------- |
    | `steps`       | spinner, "Working…", "n of N" on the right           | open                         |
    | `streaming`   | chevron down, "Used N tools · X.Xs"                  | open, all done               |
    | `done`        | 28px button, chevron right, "Used N tools · X.Xs"    | collapsed; a click reopens   |

    - The header is a `<button aria-expanded aria-controls>` once the answer is past `steps`. While working it is plain text
    - The collapse animates the rows' height with `--duration-base` (200ms); with reduced motion it is instant
    - Block: soft fill, line border, radius 12. Collapsed button: radius 8. Mono 12px throughout
  - `steps-block/StepRow.tsx`: a 28px row, with a status icon, then `fn` in ink and `(arg)` in muted, then the duration on the right once done
    - waiting: dashed ring at 55% opacity
    - running: a spinning arc (`animate-step-spin`, accent)
    - done: a filled success disc with a check, and the duration formatted with `useFormatter().number(ms, { style: 'unit', unit: 'millisecond', unitDisplay: 'narrow' })`
    - the shape changes as well as the colour (theme.md: colour is never the only cue)
    - each row has a translated accessible state (`aria-label` of `fn`, `arg` and the state). Identifiers are never translated
- **Streaming caret**: while the message is at `streaming`, `ReplyText` ends with a 2px accent caret (`animate-caret`), `aria-hidden`. It goes away at `done`
- **Skeleton handoff** (`src/components/workspace/canvas/GeneratingSkeleton.tsx`): the shapes mirror the artifact being built (the design's Skeleton note)
  - `projects`: the three card skeletons it has today
  - every other artifact: a title bar and two section-card skeletons, each with a heading bar and rows split by hairlines
  - `Canvas` passes `generating`. The panel keeps `aria-busy`
  - with reduced motion the global rule already stops the shimmer, so the blocks are static
  - the artifact still replaces the skeleton at `answerDone` (13a rule, unchanged)
- **Reduced motion in `useCopilot`**: when `prefers-reduced-motion: reduce` matches at `ask` time, every action of `buildSchedule` is dispatched at once instead of on timers
  - React batches them, so the answer renders in one step at `done`: steps collapsed, whole reply, card and citations (theme.md § Motion; design handoff: "renders in one step, already collapsed")
  - the generating tab never shows
  - the dispatch loop is a small pure helper over the schedule, so no timer runs
- **`/dev/canvas`**: the existing asks exercise every state. No new controls are needed beyond what Phase 24 left
- **Tests**:
  - `src/lib/chat/steps.test.ts`:
    - `stepStatus` across `steps` (done, running and waiting at once), `streaming` and `done`
    - `formatStep` for a file argument and a word argument
    - every step in `chat.json` formats without an empty `fn`
  - `src/lib/chat/timing.test.ts` (extended):
    - `stepDurations` has one entry per step, each within the dwell range
    - the schedule's `stepDone` times are their running sum
    - `stepsTotalMs` equals the time of the last `stepDone`

## Content and copy

New `messages/` keys under `chat.steps`. The TR and FR text is drafted by the AI:

| Key                     | EN                                                     | TR                                     | FR                                                            |
| ----------------------- | ------------------------------------------------------ | -------------------------------------- | ------------------------------------------------------------- |
| `chat.steps.working`    | Working…                                               | Çalışıyor…                             | En cours…                                                     |
| `chat.steps.progress`   | {done} of {total}                                      | {done} / {total}                       | {done} sur {total}                                            |
| `chat.steps.used`       | Used {count, plural, one {# tool} other {# tools}} · {seconds}s | {count} araç kullanıldı · {seconds} sn | {count, plural, one {# outil utilisé} other {# outils utilisés}} · {seconds} s |
| `chat.steps.done`       | done                                                   | tamamlandı                             | terminé                                                       |
| `chat.steps.running`    | running                                                | çalışıyor                              | en cours                                                      |
| `chat.steps.waiting`    | waiting                                                | bekliyor                               | en attente                                                    |

`{seconds}` is formatted with `useFormatter().number` to one decimal, so TR and FR show `1,4`. Step identifiers and arguments come from `chat.json` and are never translated.

## Out of Scope

- The composer, suggestion chips, the busy lock UI and the fallback's inline suggestions (Phase 26)
- What Phase 27 wires: the matcher calling `ask`, answers opening their artifact, citation jumps, and the language switch restart
- Live elapsed time: the durations are the schedule's values, which are what the visitor waits

## Notes

- Scope: show the agent at work (steps, caret, skeleton shape) and give reduced motion its one-step path. The reducer, its actions and the schedule's shape stay as Phase 21 left them; only `stepDurations` and `stepsTotalMs` are added
- Depends on:
  - Phase 21: `stepsDone`, `phase`, `buildSchedule`, `useCopilot`
  - Phase 24: `AssistantMessage`, `ReplyText`, the memoized message
  - Phase 13b: `GeneratingSkeleton` and the generating tab
- Constraints:
  - Hard Constraint 7: steps and streaming are presentation only, and reduced motion shows the result at once
  - theme.md § Rules: "The agent is visibly working, never stalled", so every running step has a spinner
  - D02: CSS only; the keyframes `yk-spin`, `yk-blink` and `yk-shimmer` already exist in `globals.css`
  - Hard Constraint 11: all new text in EN, TR and FR
  - coding-standards § React: `StepRow` sits in `steps-block/` under `StepsBlock`'s folder, one component per file
  - Focusable controls use `transition-[color,background-color]`
- Verification:
  - `npm test`: `steps.test.ts`, the extended `timing.test.ts`, and the existing suites
  - `npm run lint` and `npm run build` pass
  - `/dev/canvas` at 1280px, light and dark:
    - `ask projects` shows "Working… 0 of 4" with the first row spinning and the rest dashed
    - rows turn to checks with durations (320ms, 450ms…), and the header counts up
    - the header becomes "Used 4 tools · 1.4s" while the reply streams with a caret
    - at done the block collapses to the 28px button, the caret goes, and the card appears
    - clicking the button reopens the list
    - the canvas shows card skeletons for `projects` and row skeletons for `experience`
    - `ask fallback` has no steps block
  - 375px: the block fits the mobile column, and long step labels truncate rather than overflow at 360px
  - Reduced motion: an ask renders already collapsed with the whole reply, no spinner, no caret, no generating tab
  - Languages: `/dev/canvas` is English only, and the locale pages can't ask until Phases 26 and 27. For now the messages test checks that TR and FR have the keys. The TR and FR step strings get checked on screen once asking is wired in Phase 27

**Deviations recorded during implementation**

- **Answers carry their steps**: `Answer` and `AnswerScript` in `answers.ts` gained `steps`, empty for the intro and the fallback, so `AssistantMessage` gets everything for a message from `resolveAnswer`. `answers.test.ts` was updated for it
- **`finalActions(schedule)`** in `timing.ts` is the pure helper the reduced-motion path dispatches
- **Busy ref bug, found in the browser**: with reduced motion the whole answer runs in one batch, so `isBusy` goes from false to false and the effect that syncs the hook's busy ref never fires. The ref stayed `true` and every later ask was dropped. `ask` now resets the ref after the one-step path. Checked: three asks in a row each render, already collapsed
- **`src/lib/motion.ts`** (new): `prefersReducedMotion()` and `scrollBehavior()`. The same media query was about to sit in three files (`PageNav`, `MessageStream`, `useCopilot`), and all three now use it
- **Step state for screen readers** is visually hidden text after the identifier (", done") rather than an `aria-label` on the `<li>`. The row reads the same, and a list item's own label isn't reliably announced
- **Files**:
  - `StepRow`'s icon is its own component in `steps-block/step-row/StepIcon.tsx` (one component per file)
  - the spinner and icon classes `StepsBlock` and `StepIcon` share sit in `steps-block/styles.ts`
- **Collapsed width**: the rows wrapper has `contain: inline-size`. Without it, the hidden rows still counted toward the block's fit-content width and the collapsed button stretched the full width
- **Timings unchanged**: watched in the browser, dwell 320/450/270/390ms for `projects` (1.4s), streaming within the cap, and the fallback after 300ms all read right, so no constant changed
- **Mobile check**: the locale pages can't ask yet, so the 375px check narrowed the dev stream column to 311px (a 375px screen less its padding). The block fits, and long labels such as `search_knowledge("experience")` truncate with an ellipsis
- **Review fix: the collapse no longer squeezes the rows**: the block used to switch to the compact button's width the moment the answer ended, while the rows were still collapsing, so they squeezed into 178px for 200ms. The block now keeps its open shape until the rows' `transitionend` (or `transitioncancel`) fires on the wrapper itself, then becomes the compact button
  - a block that mounts already done (reduced motion) starts compact
  - a click that collapses under reduced motion goes compact at once, since no transition runs
  - checked by dispatching the events: settle, reopen wide, a child's event ignored, cancel settles. The Playwright window ran in the background (`requestAnimationFrame` throttled to about one frame a second), so its transitions barely advanced and never fired `transitionend` on their own
- Verified in the browser:
  - `/dev/canvas` 1280px light and dark:
    - "Working… 0 of 4" with the first row spinning and the rest dashed, then checks with 320ms and 450ms as the header counts up
    - "Used 4 tools · 1.4s" with a caret while the reply streams, then collapsed to the button at done, with no caret and the card shown
    - a click reopens the list (`aria-expanded` true, rows not inert) and closes it again
    - card skeletons for `projects`, row skeletons for `experience`
    - the fallback has no steps block
  - Reduced motion: each ask renders at once, collapsed, with the whole reply and no spinner, caret or generating tab

# Phase 21 — Chat Reducer

## Status

Completed

## Goals

- **`src/lib/chat/reducer.ts`**: the pure workspace reducer. It holds the tab rules from `tabs.ts` and adds messages and the busy flag:

  ```ts
  AnswerSource     = { kind: 'intro' } | { kind: 'fallback' }
                   | { kind: 'intent'; intentId: string; artifact: ArtifactId }
  UserMessage      = { kind: 'user'; id: string; text: string }
  AssistantMessage = { kind: 'assistant'; id: string; source: AnswerSource;
                       phase: 'steps' | 'streaming' | 'done';
                       stepsDone: number; visibleWords: number }
  Message          = UserMessage | AssistantMessage
  WorkspaceState   = { messages: Message[]; canvas: CanvasState; isBusy: boolean }
  ```

  - `INITIAL_WORKSPACE`: one intro assistant message, already `done`, plus `INITIAL_CANVAS` (Summary open) and `isBusy: false` (theme.md § Initial load)
  - Message ids are made from the message count (`m0`, `m1`…), so they are deterministic and unique. Messages are never removed
  - `workspaceReducer(state, action)` takes a `WorkspaceAction` union and switches over it exhaustively:
    - `ask { text, source }`, where `source` is an intent or the fallback, never the intro. It trims `text`. It does nothing while busy or when `text` is empty. Otherwise it appends the user message and an assistant message and sets `isBusy`. An intent starts at `steps` and calls `startGenerating(artifact)`. The fallback starts at `streaming` and leaves the canvas alone (theme.md § Fallback)
    - `stepDone`: `stepsDone + 1` on the running message while it is at `steps`
    - `streamStart`: moves the running message from `steps` to `streaming`
    - `wordsShown { count }`: sets `visibleWords` and never lowers it
    - `answerDone`: sets the running message to `done` and clears `isBusy`. For an intent it calls `finishGenerating`, so the user's tab choice is kept (13a rule)
    - Canvas actions: `openTab`, `activateTab`, `closeTab`, `openSheet` and `closeSheet` call `tabs.ts` and still work while busy (13a: other tabs stay switchable while generating)
  - The running message is the last message, when it is an assistant message that isn't `done`. If no answer is running, `stepDone`, `streamStart`, `wordsShown` and `answerDone` return the same state
- **`src/lib/chat/timing.ts`**: draft timing constants and a pure schedule builder. Phase 25 tunes the values:
  - Constants from theme.md § Motion: `STEP_DWELL_MIN_MS = 250`, `STEP_DWELL_MAX_MS = 500`, `WORD_INTERVAL_MS = 28`, `REPLY_MAX_MS = 1600`, `FALLBACK_DELAY_MS = 300`
  - `countWords(text)`: the number of whitespace-separated words, used for `wordCount`
  - `buildSchedule({ stepCount, wordCount, isFallback })` returns `{ at: number; action: WorkspaceAction }[]`. `at` is in ms from the send, never decreasing:
    - intent: one `stepDone` per step, with a deterministic dwell between the min and max (a fixed cycle, never `Math.random`). Then `streamStart`, then `wordsShown` ticks every `WORD_INTERVAL_MS`, then `answerDone`
    - fallback: no steps. Words start after `FALLBACK_DELAY_MS`, then `answerDone`
    - long replies show several words per tick, so streaming stays within `REPLY_MAX_MS`. The last tick always shows `wordCount`
- **`src/hooks/use-copilot.ts`** (`useCopilot`): `useReducer(workspaceReducer, INITIAL_WORKSPACE)`, returning `[state, actions]`:
  - `ask({ text, source, stepCount, wordCount })`: does nothing while busy. Otherwise it clears any pending timers, dispatches `ask`, then schedules each `buildSchedule` entry with `setTimeout`. Busy is read from a ref, so the callback stays stable
  - Canvas actions `open`, `activate`, `close`, `openSheet` and `closeSheet`. These form the `CanvasActions` type, which now lives here. `startGenerating` and `finishGenerating` are gone from it: only an answer starts or ends generating
  - Timers live only in this hook and are cleared on unmount and when a new answer starts (coding-standards § State)
- **Replace the stand-in hook**: `src/components/workspace/Workspace.tsx` and `src/components/dev/CanvasPreview.tsx` switch to `useCopilot`, and `Canvas.tsx` imports `CanvasActions` from `@/hooks/use-copilot`. **Delete `src/hooks/use-canvas-tabs.ts`** (confirmed by the developer)
- **`/dev/canvas`** (`CanvasPreview`): the Start and Finish generating buttons are replaced by:
  - `ask projects`: a full timed intent answer for `projects` with sample counts (3 steps, about 40 words)
  - `ask long`: an intent with about 150 words, to show the reply cap
  - `ask fallback`
  - each one disabled while `state.isBusy`

  Close all stays. The JSON dump shows the whole `WorkspaceState`, so phases, `stepsDone` and `visibleWords` can be watched. Dev labels stay English
- **Tests**:
  - `src/lib/chat/reducer.test.ts`:
    - the initial state
    - an intent `ask`: user and assistant messages added, unique ids, busy, the generating tab active
    - a fallback `ask`: `streaming`, canvas unchanged
    - `ask` while busy, and with blank text, does nothing
    - the full intent sequence through `answerDone`, which opens the artifact and clears busy
    - switching tabs while generating keeps that tab after `answerDone`
    - progress actions with no running answer return the same state
    - `wordsShown` never lowers the count
    - canvas actions call `tabs.ts` and work while busy
    - no input state is mutated
  - `src/lib/chat/timing.test.ts`:
    - `at` never decreases
    - `stepCount` `stepDone` entries, each dwell within the min and max
    - the last `wordsShown` equals `wordCount`
    - streaming fits within `REPLY_MAX_MS` for a long reply
    - the fallback has no steps and starts at `FALLBACK_DELAY_MS`
    - `answerDone` comes last
    - `countWords` handles extra whitespace
- **`context/project-overview.md` § Session state**: `Message` uses `source: AnswerSource` instead of `intentId | null`, so the intro and the fallback differ. `Workspace` becomes `{ messages, canvas: CanvasState, isBusy }`

## Out of Scope

- The matcher, `chat.json` and its loader (Phase 22). `ask` takes an already resolved source and counts; Phase 27 connects matcher → `ask`
- Rendering messages, artifact cards and citations (Phase 24); the step timeline UI, reduced motion and tuned timings (Phase 25); the composer and busy lock UI (Phase 26)
- Intro on load, mobile cards opening the sheet, citation jumps, hash URLs and language-switch restart (Phase 27). A locale change remounts the page, so no `reset` action is added now

## Notes

- Scope: workspace state as pure, tested TypeScript plus a hook that runs a basic timed answer. Nothing changes on the real page; `/dev/canvas` shows the run
- Depends on: Phase 13a (`tabs.ts`), Phase 13b/14 (`Canvas`, `ArtifactSheet`, the stand-in hook), Phase 02 (`ArtifactId`)
- Decided at spec time (developer): **the hook runs a basic timed sequence now**, with draft constants; Phase 25 tunes them and adds the reduced-motion path. **`useCopilot` replaces `useCanvasTabs`**, and the file is deleted
- Decided at spec time:
  - **canvas state is nested** (`canvas: CanvasState`) rather than flattened, so `tabs.ts` functions apply unchanged and `Canvas` keeps its `state` prop
  - **`source` replaces `intentId | null`**: with only `null`, the intro and the fallback look the same, and the intro shows a Summary card on mobile while the fallback shows none
  - **timing is a pure schedule** (`buildSchedule`) and the hook only plays it back. The order and the reply cap are unit tested, and no timer decides state (coding-standards § Boundaries)
  - **with reduced motion, the UI treats a `done` message as all steps finished and the full reply shown**. `answerDone` alone is enough to skip the animation, so the reducer stores no totals
- Constraints:
  - `src/lib/chat/` stays pure: no React, no DOM, no timers; functions return new state and never mutate
  - Unions over flags; `WorkspaceAction`, `AnswerSource` and `phase` are switched exhaustively
  - Named constants for every timing value (no magic numbers); `@/` imports; hook file `use-copilot.ts` exporting `useCopilot`
  - User text is stored as plain text and never rendered as HTML (Hard Constraint 9)
  - No visible text is added on the real page, so there are no new `messages/` keys. The dev route is English only
- Verification:
  - `npm test` (new `reducer.test.ts` and `timing.test.ts`, existing `tabs.test.ts` still green), `npm run lint`, `npm run build` pass
  - `/dev/canvas` at 1280px:
    - `ask projects`: the generating tab appears and becomes active, `stepsDone` climbs to 3, the phase moves to `streaming`, `visibleWords` climbs, then `projects.tsx` opens and `isBusy` is false. The ask buttons are disabled meanwhile
    - switch to another tab mid-answer: it stays active when the answer ends
    - `ask long`: streaming ends within about 1.6s
    - `ask fallback`: no generating tab, the canvas is unchanged
    - leave the route mid-answer: no console errors (timers cleared)
  - `/dev/canvas` at 375px: sheet buttons still open the sheet; no horizontal scroll
  - Real page `/en`, `/tr`, `/fr` at 375px and 1280px, light and dark: canvas and sheet behave as before (Summary open on desktop), no console errors

**Deviations recorded during implementation**

- `wordsShown` applies only while the running message is `streaming`, so words never show before the steps finish. The spec only said it never lowers the count
- Canvas actions return the same state object when `tabs.ts` changes nothing (e.g. closing a tab that isn't open), like the other no-op rules
- `useCopilot.ask` also ignores blank text before it sets its busy ref. Otherwise the ref would stay busy while the reducer, which ignores blank text, never becomes busy
- Timing details: the dwell cycle is `[320, 450, 270, 390, 500, 250]` ms. The first word shows when streaming starts, with at most 58 ticks (`floor(REPLY_MAX_MS / WORD_INTERVAL_MS) + 1`), so streaming lasts at most 1596ms. The fallback schedules no `streamStart`, because it starts streaming. `answerDone` fires at the same time as the last word tick
- Extra exported types: `AskSource` and `AnswerPhase` (reducer), `ScheduledAction` and `ScheduleInput` (timing), `AskRequest` and `CopilotActions` (hook)
- `/dev/canvas` sample answers: `ask long` and `ask fallback` use 150 and 24 words
- Tests: `reducer.test.ts` 17, `timing.test.ts` 20. Beyond the spec: deterministic schedule, empty reply, ids across answers, steps and words ignored in the wrong phase, an intent for an already open artifact, a reply-length sweep (1–400 words) for the cap, dwells past the end of the cycle, and playing a schedule back through the reducer. 250 tests in 15 files
- Verification used the dev server already running on port 3000
- Verified:
  - `/dev/canvas` at 1280px, `ask projects`: generating tab active, 3 steps at about 320/450/270ms, 40 words over about 1.1s, then `projects.tsx` active. `isBusy` cleared and buttons re-enabled; ids `m0`–`m2`
  - switching to `summary.tsx` mid-answer keeps it active, with `projects` added to the tabs
  - `ask long`: 150 words streamed in about 1.4s. A click while busy is ignored (disabled button)
  - `ask fallback`: `streaming` from the start, no generating tab, first word at about 300ms, canvas unchanged
  - leaving the page mid-answer: no console errors or warnings
  - `/en` at 1280px light and `/tr` at 1280px dark: Summary open as before. On the real page, closing the tab shows the empty state and reopening works
  - `/fr` at 375px: no dialog, no inert, no horizontal scroll
  - `/dev/canvas` at 375px: the sheet opens at 88% height, and Esc closes it after its exit animation
- Not verified: the hook's unmount cleanup through a client-side navigation (none exists yet), apart from React Strict Mode's dev remount. Reduced motion has no path yet (Phase 25)

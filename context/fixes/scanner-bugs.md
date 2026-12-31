# Fix — Scanner Bugs

## Status

Completed

## Goals

Four bugs that the code scanner found during the restructure (2026-12-31), fixed before Phase 32 so the E2E flows are written against correct behavior. No new visible text.

### 1. An interrupted answer never leaves the chat frozen

**Today:** switch the language while an answer runs, then press Back. The old page returns with the composer stuck on "Answering — one moment…" until a reload.

**Cause:** the page is hidden, not removed (React `<Activity>`, through `cacheComponents`), so its state survives. The cleanup in `src/hooks/use-copilot.ts` clears the timers and aborts the model request, and nothing is left to send `answerDone`.

**Fix:** the cleanup also finishes the running answer at once, so Back shows a complete answer and a free composer:

- **Prewritten answer** (chip, slash command, `/help`, fallback): dispatch `answerDone`. A finished answer already shows its full reply and steps, and its artifact opens in the canvas state.
- **Model answer:** dispatch `modelFailed` with the matcher's answer for the same question, then `answerDone`. This is the existing rule for a model answer that fails at any point, with the same notice line.
- `askModel` keeps the matcher's source beside its `AbortController` in the `request` ref, so the cleanup can read it.
- When the model stream ends, its handler does nothing unless its request is still the current one. Otherwise a stream that failed just as the page was hidden could start playing the matcher's answer over a finished one.
- With no answer running, both actions change nothing (the reducer already ignores them), so the development double mount and an ordinary page change are safe.

### 2. The steps block shrinks with reduced motion

**Today:** with reduced motion, "Used N tools · X.Xs" stays a full-width bar after a model answer instead of the small button.

**Cause:** `StepsBlock.tsx` shrinks on `transitionend`, and reduced motion removes every transition, so the event never fires. Prewritten answers aren't affected, as they appear already finished.

**Fix:** in `src/components/chat/message-stream/assistant-message/StepsBlock.tsx`, the closed block also carries the compact classes as `motion-reduce:` variants, on both the box and its button. This is CSS only, because `prefersReducedMotion()` must not be read during render. `toggle` then no longer needs to read it. With motion on, nothing changes.

### 3. Shift+Tab leaves the composer

**Today:** with the slash menu open, Shift+Tab completes the highlighted command, so a keyboard user can't move back.

**Fix:** in `src/hooks/use-composer.ts`, only Tab without Shift completes. Shift+Tab moves focus back, and the menu closes when focus leaves the composer, as it does now.

### 4. A wrong store address never reaches the logs

**Today:** `UPSTASH_REDIS_REST_URL` accepts any URL. With the Redis address (`rediss://…`) in place of the REST one, the Upstash client throws an error that repeats the whole address, password included. `getLimitStore()` runs outside a `try`, so the error leaves the endpoint uncaught and can reach the server logs.

**Fix:** in `src/lib/agent/env.ts`, accept only `http` and `https` addresses: `z.url({ protocol: /^https?$/ })`. Any other address then counts as "store not configured", which is already handled:

- **production:** the model is refused and the visitor gets the matcher's answer; the log says only "Counter store refused"
- **development:** the in-memory counters are used

### 5. Tests and docs

- `src/lib/agent/env.test.ts`: `readStoreEnv()` returns null for a `rediss://` address with a made-up password.
- `src/lib/agent/limits.test.ts`: `getLimitStore()` returns no store for that address in production, and doesn't throw.
- `src/lib/chat/reducer.test.ts`, for the two ways the cleanup ends an answer:
  - an intent cut off in the middle of its steps, then `answerDone`: done, not busy, artifact open
  - a model answer cut off after its artifact and some text, then `modelFailed` and `answerDone`: the matcher's answer, done, not busy, no generating tab left
- `context/theme.md` § Answer running: one line saying that leaving the page finishes the running answer at once, so Back never shows a frozen chat.

## Notes

- Spec: `context/fixes/scanner-bugs.md`
- Branch: `fix/scanner-bugs`
- How sure we are of each bug:
  - 1, 2 and 3 were reproduced in the browser
  - 4: the thrown error, with the password in it, was reproduced with a made-up address; the log line itself was not
- Settled while writing, confirmed in review:
  - An interrupted model answer becomes the saved answer, with the existing notice "Live AI answers are paused right now…". Letting the model finish in the background would show the real answer on Back, but it would also spend tokens for visitors who never return.
  - The cleanup sends `answerDone` instead of the remaining timed steps, as proposed earlier: the result is the same with less code.
- Constraints:
  - `src/lib/chat/` stays pure, and timers stay in the hook
  - no secret or address in a log or a test
- Out of scope: splitting `Workspace.tsx`, follow-up chips for short answers, E2E flows (Phase 32)
- Verification:
  - `npm test`, `npm run lint`, `npm run build`
  - Bug 1, in the browser: ask with a chip, switch to Türkçe while it runs, press Back: full answer, composer free, and a new question works. Repeat with `/help`, and with a typed question while `/api/chat` is mocked to stay open (no model use)
  - Bug 1, after an answer has finished: switch language and press Back; nothing is replayed and no notice appears
  - Bug 2: reduced motion on, a mocked model answer: the block is small when closed and full width when opened; with motion on, it still collapses smoothly
  - Bug 3: type `/pro`: Tab completes, Shift+Tab moves focus back, and `/` still focuses the composer
  - 1280px and 375px, light and dark; EN and TR

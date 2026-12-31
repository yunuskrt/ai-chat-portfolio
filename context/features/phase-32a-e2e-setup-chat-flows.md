# Phase 32a — E2E Setup and Chat Flows

## Status

Completed

## Goals

1. **Playwright**: `@playwright/test` as the only new dev dependency, with its Chromium and WebKit browsers.
2. **`playwright.config.ts`**, following § Test server and § Never stuck:
   - `desktop` (Chromium, 1280 × 800) runs every desktop test
   - `mobile` (WebKit, iPhone size, touch) runs every mobile test, as Safari is the iPhone's browser
3. **Commands**: `npm run e2e` builds the site and runs the suite. `npm run e2e:only` skips the build, for repeated runs.
4. **Streaming mock** (`e2e/support/mock-chat.ts`): replaces `fetch` for `/api/chat` in the page and sends the endpoint's real NDJSON events (types from `src/lib/agent/protocol.ts`).
   - The test decides when each event arrives, so "during an answer" is an exact moment and not a guess
   - It records each request, so a test can check the language and the history sent
   - It can also answer 429, end early or stay silent
5. **Helpers** (`e2e/support/`): open the workspace, ask, run a command, wait for the answer to end, set theme, language and motion. Labels come from `messages/*.json`, and names and counts from `src/content/`, so a content edit doesn't break a test.
6. **Guards on every test**: it fails on an uncaught page error, an unexpected console error, or a call to `/api/chat` that it did not mock or expect. The two Vercel scripts that exist only on Vercel (`/_vercel/…`) are allowed to be missing.
7. **Chat tests** (`e2e/chat/*.spec.ts`): every row of § Coverage.
8. **Housekeeping**: `test-results/` and `playwright-report/` in `.gitignore`, `.prettierignore` and ESLint's ignores; the commands in `CLAUDE.md` and `README.md`; the E2E lines in `coding-standards.md` match what was built.

## Test server

- The suite tests the **production build** (`next start`) on port **3100**, started and stopped by Playwright. The dev server on port 3000 is never used or stopped.
- It starts with `OPENAI_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` and `SENTRY_DSN` set to empty, which overrides `.env.local`. This suite therefore **cannot** reach the real model, use up the limits or send an alert.
- With no key, the real endpoint answers `failed`. One test uses this on purpose, unmocked, to prove the path from the real endpoint to the saved answer.

## Never stuck

| Limit                         | Value                                    |
| ----------------------------- | ---------------------------------------- |
| One expectation               | 5 s                                      |
| One test                      | 30 s                                     |
| Starting the server           | 60 s                                     |
| The whole run, without build  | 10 min, then Playwright stops it         |
| Retries                       | 0: a test that fails sometimes is a bug  |
| Stop after                    | 10 failed tests                          |

- No fixed waits (`waitForTimeout`) and no loops that wait for a condition: only Playwright's own expectations, which always end.
- Target: under 3 minutes for 32a and 32b together, with tests in parallel. Most tests run with reduced motion, where answers appear at once; the motion tests turn it on.

## Coverage

"Both" means `desktop` and `mobile`. Every feature is tested fully once; § Main flow repeats across languages and themes.

| Feature | What the test proves | Where |
| ------- | -------------------- | ----- |
| Start | The intro with "See more in Summary", the chips, the AI note (D18); nothing opens by itself | Both |
| Suggestion chips | Each visible chip gives its saved answer, its artifact and tags, with no call to `/api/chat`; no Badges chip while there are no badges | Desktop |
| Prewritten steps (motion on) | Spinner, check and duration for each step, reply word by word, then "Used N tools"; the block opens again on click | Desktop |
| Busy lock | Input, send, chips and `/` are off during an answer and return after it | Both |
| Follow-up chips (E02) | Up to three under the newest answer only; answered ones are left out; tapping one asks it; none on the intro or a fallback | Both |
| Slash menu | Opens on `/`, filters, ↑ ↓ Enter Esc, Tab completes, Shift+Tab leaves; `/` outside a field focuses the composer | Desktop |
| Slash commands | `/summary`, `/projects`, `/experience`, `/certs`, `/contact`, `/all` open their view; `/cv` downloads the PDF with no answer; `/badges` is hidden and gets the fallback | Desktop |
| More commands (E03) | `/help` lists clickable commands; `/theme dark`, `light` and `system` apply with no answer; `/lang tr` restarts in Turkish; a wrong argument gets the fallback | Desktop |
| Model answer (E04) | Live steps, a growing reply, bold and code, the generating tab and then the artifact; the request holds the language and earlier turns, without help and fallback answers | Both |
| Topic answer (E05) | Tags from several sections; a tag from another view opens that view and jumps to its card | Both |
| One item (E01) | "Tell me about Lineup" lands on the Lineup card with the ring; in chat only and on mobile, See more opens at the card | Both |
| See more and tags | The link opens the right view, and each tag its own item | Both |
| Short fact | A model answer with no artifact has no See more row and no follow-up chips, as confirmed by the developer | Desktop |
| Live answer fails | At the start, halfway, at the limit (429) and with no reply for 15 s (test clock moved forward): the saved answer with the "paused" line, and no error text | Desktop |
| Real endpoint, no key | Unmocked: the same saved answer appears | Desktop |
| Unmatched question, live answers down | The fallback reply; the canvas is unchanged | Desktop |
| Leaving during an answer | Switch language during an answer, then go Back: a finished answer, a free composer, and a new question works. For a chip and for a model answer | Desktop |
| User text | `<img onerror>` typed as a question shows as plain text and runs nothing | Desktop |
| Screen readers | The finished reply is announced once, not word by word | Desktop |

### Main flow

One flow: load, ask with a chip, open See more, jump with a tag, ask a mocked model question, see its artifact. It runs in **EN, TR and FR × light and dark × desktop and mobile** (12 runs), checking the labels of that language, no horizontal page scroll and the colours of that theme.

## Out of Scope

- Canvas, sheet, split, settings, artifacts, SEO and accessibility (32b), and the real model (32c)
- Comparing screenshots pixel by pixel: they break on every content edit
- Firefox, and running the suite on GitHub (CI)
- Logic already covered by the 952 unit tests: every keyword, limits, log outcomes and alerts (E08)

## Notes

- Scope: first of three. 32a sets up the tools and tests the chat, 32b tests everything around the chat, 32c asks the real model.
- Depends on: E01–E08 (all built).
- Constraints:
  - Tests find controls by role and label, as a visitor would. No `data-testid` is added to the app
  - Only bug fixes change `src/`. A small bug found here is fixed in this branch with its test and recorded below; a large one, or one that changes behaviour, stops the work and is brought to the developer
  - `next build` also type-checks `e2e/`. Vitest keeps reading only `src/**/*.test.ts`
  - Playwright may need to download newer browsers than those already on this Mac
- Verification:
  - `npm run lint`, `npm test`, `npm run build` and `npm run e2e` pass, and the suite passes three times in a row
  - Tests can fail: break the See more link and the busy lock on purpose, see the matching tests fail, and put them back
  - After a run, nothing is left on port 3100, and port 3000 still answers if it did before
- **Deviations recorded during implementation:**
  - New path alias `@e2e/*` in `tsconfig.json`, like `@messages/*`, so tests also have no relative imports
  - The two Vercel scripts are answered with an empty file instead of being allowed to fail, so no console error needs an exception
  - The unmocked test checks the endpoint's own answer with a separate request: the browser drops the answer's text once the app has closed the stream
  - The ring is recorded as it appears, and steps, streaming, the 15 second silence and leaving during a chip answer run on Playwright's test clock, so no test depends on the computer's speed
  - One more failure case: the connection drops without an error
  - Found in the review: the page itself can never scroll sideways, as the app's frame hides what sticks out. The main flow measures the frame, the message list and the open view instead (`fitsWidth`)

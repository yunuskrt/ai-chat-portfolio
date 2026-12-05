# Manual Action

Writes a step-by-step manual-testing guide for a feature, or runs one and reports the results.

| Usage | Does |
| --- | --- |
| `/feature manual` | Writes the guide for the feature in current-feature.md |
| `/feature manual <spec> [<spec>…]` | Writes one guide for the named specs in `context/features/` or `context/fixes/` (e.g. two phases tested together) |
| `/feature manual run [<file>]` | Follows a guide and reports. Default: the current feature's guide |

## File name

`context/docs/<id>-manual-testing.md`, where `<id>` is:

- the phase id from the spec's H1, lowercased: `Phase 12` → `phase-12`, `Phase 25a` → `phase-25a`, `E01` → `e01`
- for a fix: `fix-<kebab-name>`
- for several specs: their ids joined in build order: `phase-24-phase-25`

If the file exists, show what would change and ask before overwriting.

## Writing a guide

1. **Find the scope.** Read current-feature.md, or the named specs: Goals, Notes, deviations and Out of Scope. With no feature loaded and no spec named, error: "Load a feature or name a spec: /feature manual <spec>".
2. **Verify before you write.** Every expected output must come from the code or a live run, never from memory:
   - the diff (`git diff main`) and the components, copy and messages it touches
   - `src/content/`: the known answers — which chip or `/command` opens which artifact, the exact reply text, which citations appear, what the fallback says
   - timing constants in `src/lib/chat/` (how long steps and streaming take)
   - dev-only routes or switches the spec defines (for example `/dev/theme`), and whether they exist in a production build
3. **Choose the methodology** for each goal: browser clicks at set viewport widths, keyboard-only paths, the theme toggle and DevTools emulation (dark mode, reduced motion), each locale URL (`/en`, `/tr`, `/fr`), the production build (`npm run build && npm run start`). Prefer the cheapest path that proves the goal end to end.
4. **Ask before writing** (with `AskUserQuestion`, questions and options in English and Turkish) when a goal has no clean manual path or a costly one. Give a recommended option first. Typical cases:
   - a state that passes too fast to see (a step, the skeleton)
   - a step that needs the production build instead of the dev server
   - a check that needs a real phone instead of an emulated viewport
5. **Never ask the developer to edit code.** Changing a browser or OS setting is fine, as long as the guide restores it in its clean-up part.
6. **Write it for the developer,** short and concise:
   - **Header:** title `# Manual Testing — <ID> <Title>`, then the line "Follow it top to bottom. Each step says what to do and what you should see. If anything differs, stop and report the step number with what you saw." Then **You need** and a time estimate.
   - **Part 0 — Setup:** which server (dev or production build), browser window sizes, DevTools rendering panel (color scheme, reduced motion), browser language if detection is tested, a clean tab (no language cookie, no stored theme).
   - **Parts** ordered so each builds the state the next one needs. Number steps `N.M`. Each step gives the action, then **Expect:** bullets with the exact copy, the artifact or tab that opens, focus position, and timings.
   - **Tables** for anything looked up: chip → artifact → citations, slash commands, viewport sizes, the expected text per language.
   - **A clean-up part:** restore every setting the guide changed (emulation, window size, OS reduced motion, browser language), and clear the language cookie and stored theme.
   - **Troubleshooting:** a table from what you see to the likely cause.
7. **Build in the known traps:**
   - Reduced motion makes steps and streaming instant, so "Working…" may never be visible.
   - The breakpoint is measured on the workspace container, not the window; a docked DevTools panel changes it.
   - Dev server and production build can differ (fonts, dev routes, hydration warnings only in dev).
   - Workspace state is in memory: a reload or a language switch resets chat and tabs.
   - The language cookie wins over browser-language detection; clear it to test detection.
   - A stored theme overrides the system setting; set the toggle to system before testing `prefers-color-scheme`.
   - Clipboard copy can be refused outside a secure context or without a user gesture.
8. **Check it:** `npx prettier --check` on the file. Don't commit; `/feature complete` includes it.
9. **Report:**
   - start with a "Written for:" line
   - give the file path and a table of its parts
   - list every setting change the guide asks for

## Running a guide (`run`)

1. **Read the whole guide.** Don't edit it during the run. A wrong step is a finding for the report.
2. **List the steps you can't follow as written,** then ask once with `AskUserQuestion` (English and Turkish), before starting. Offer an equivalent or a skip for each. Typical cases:
   - DevTools-only UI. Playwright `emulateMedia`, `setViewportSize` and `route` can usually do the same job.
   - starting, restarting or stopping the developer's servers. Never do this without asking.
   - anything needing a real device
3. **Run it in order:**
   - **Browser:** Playwright, with a fresh context for a clean tab.
   - **Terminal:** Bash. Keep files in the scratchpad.
   - **Evidence:** record the actual text, the opened artifact, focus position and console errors for each step.
   - **Fast states:** when a state passes too quickly to sample, slow it (CPU throttling or a longer wait), don't change the code, and recheck.
4. **Clean up:**
   - Restore every setting, stop any server you started, and close the browser.
   - Name anything you left behind.
5. **Report:**
   - a table: Step, Result (✅ pass, ❌ fail, ⏭ skipped), What I saw
   - then the findings: bugs, wrong or unclear steps in the guide, and observations, each with a suggested fix
   - Don't fix anything without being asked.

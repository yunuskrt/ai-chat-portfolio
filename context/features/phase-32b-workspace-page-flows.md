# Phase 32b — Workspace and Page Flows

## Status

Completed

## Goals

1. **Workspace tests** (`e2e/workspace/*.spec.ts`): § Workspace.
2. **Artifact tests** (`e2e/artifacts/*.spec.ts`): § Artifacts.
3. **Page tests** (`e2e/pages/*.spec.ts`): § Pages and search engines.
4. **Accessibility scan**: `@axe-core/playwright` (dev dependency) checks the states in § Accessibility for WCAG A and AA problems. Phase 29 left this automation to Phase 32.
5. **Docs**: `todo.md` stays untouched; `project-overview.md` § Status and `coding-standards.md` § Testing match what was built.

## Workspace

| Feature | What the test proves | Where |
| ------- | -------------------- | ----- |
| Header | CV at every width. Show everything and Contact as buttons from 1024px, in the `…` menu from 760 to 1023px, and in settings below 760px | 1280, 900 and 375px |
| Settings popover | Opens from the chat row, from the canvas row while the chat is hidden, and from the header on mobile; Esc closes it and focus returns | Both |
| Theme | Follows the system, also when it changes live; Light and Dark override it, survive a reload and are set before the first paint; System returns | Desktop |
| Language | The dropdown changes the address and restarts the workspace; `/` then opens the remembered language | Both |
| Canvas tabs | Open, switch, no duplicates, close the active one, close all; the empty canvas lists seen files and reopens one | Desktop |
| Generating tab | Shown with its skeleton while an answer runs, then replaced | Desktop |
| Chat view button | Hide and Show chat, `⌘\` and `⌘⇧\`; focus moves as in `theme.md` § View toggle; every visit starts chat only | Desktop |
| Artifact only | The floating composer asks a question and brings the chat back | Desktop |
| Resizable split | Drag, the 340 and 420px minimums, snap closed and back, double-click and Enter reset to 40/60, arrow keys, Home and End | Desktop |
| Mobile sheet | See more opens it; chips switch artifacts; Close, Esc and the scrim close it; focus stays inside and returns to the link | Mobile |
| Direct link | `/en#projects` opens Projects | Both |

## Artifacts

Expected names and counts are read from `src/content/`, never typed into a test.

| Feature | What the test proves | Where |
| ------- | -------------------- | ----- |
| Summary | Photo, name, figures equal to the content's counts, CV; each "Ask next" button asks its question | Desktop |
| Projects | Every project, featured first, with its links; each case study opens and closes | Both |
| Experience | Skills with AI marked primary; every role, newest first, "Now" on the current one | Desktop |
| Credentials (E06) | Every certificate with its image, View PDF and Verify; every school; the title says "Certificates and education" | Desktop |
| Credential preview | A click opens the large image; Close, Esc and the scrim close it; on mobile it sits above the sheet and closing it leaves the sheet open | Both |
| Contact | Copy email fills the clipboard and shows the toast; when copying is refused, the address is shown; the phone number appears nowhere (D06) | Desktop |
| CV | The header, Contact and `/cv` downloads are the real PDF | Desktop |
| Show everything | Every section in order; each "On this page" link jumps to its section | Both |
| Files and links | Every image, PDF and icon of the site answers 200. External links open in a new tab with `noopener noreferrer`; their addresses are listed, not visited | Desktop |

## Pages and search engines

| Feature | What the test proves |
| ------- | -------------------- |
| First visit | `/` goes to `/tr` or `/fr` for those browser languages, and to `/en` for any other |
| Page tags | In each language: `<html lang>`, title, description, canonical, `hreflang` with `x-default`, share image, Person data. The expected address comes from `SITE_URL`, so the change to `.ai` in Phase 33 needs no test edit |
| Search engine files | `robots.txt` blocks `/dev`; `sitemap.xml` lists the three languages; every page's share image loads |
| Site icon (E07) | The three icons are linked and answer with the right type, on a page and on the 404 page |
| Not found | `/en/x`, `/tr/x` and `/fr/x` give status 404 with text in that language and a working way back |
| Without JavaScript | In each language, every project, role, certificate and contact link can be read |
| Development pages | `/dev/theme` is not available in the production build |
| Speed and visit counting (E08) | The page asks for both Vercel scripts; the scripts themselves exist only on Vercel (Phase 33) |

## Accessibility

- **axe scan**, light and dark: chat after an answer, slash menu, settings, each artifact, credential preview, mobile sheet, 404 page. No serious or critical problem is allowed. A lesser one is listed in the results.
- **Keyboard only**: ask a question, open its artifact, jump with a tag, change the theme and close everything, without a mouse; the focus is visible at each stop.
- **Reduced motion**: an answer, a view change and the sheet appear at once, with no caret or shimmer.
- **Narrow screens**: no horizontal page scroll at 360px in EN, TR and FR, for the chat and for every artifact in the sheet; buttons are at least 44px on touch screens.

## Out of Scope

- The error page ("Something went wrong"): it needs a crash that a production build can't be asked for. It was checked by hand in Phase 30, and stays the one screen without an automated test
- Badge cards: there are no badges yet; unit tests cover their rules
- Visiting external links, as other sites block or slow automated visits; checked by hand in Phase 33
- Vercel's own parts, the `.ai` address and a real iPhone (Phase 33)

## Notes

- Scope: second of three; everything around the chat.
- Depends on: 32a (config, test server, limits, mock, helpers and guards, all unchanged here).
- Constraints:
  - The rules of 32a hold: no retries, no fixed waits, controls found by role and label, and the same handling of bugs that are found
  - If the developer adds a badge, its tests are added then: the first badge changes the Credentials title, the chips and `/badges`
- Verification:
  - `npm run lint`, `npm test`, `npm run build` and `npm run e2e` pass, and the suite passes three times in a row
  - The whole suite's time is recorded here, with the 3 minute target
  - Tests can fail: break the sheet's focus return and one translation on purpose, see the matching tests fail, and put them back
- **Bugs found and fixed** (small, no visible change):
  - On iPhone (Safari), closing the sheet put the focus on the message list instead of the See more link or tag: Safari doesn't focus a tapped button. Both now take the focus when tapped
  - A sheet opened from the settings popover returned the focus to the text field, as its row was gone; it now returns to the gear
  - The canvas tab strip had its Close buttons inside the `tablist`, which may hold tabs only (axe: critical). The `tablist` now sits beside the strip and owns the tabs through `aria-owns`
  - "Used N tools" was 28px tall on touch screens; its touch area is now 44px, with the same look
- **Kept as it is (developer's decision):** in Show everything, the "On this page" links are 29px tall on a phone. That meets WCAG 2.2 AA (24px) but not our 44px rule
- **Results:** 218 browser tests (154 new) in 28 files. The whole suite took 1.1 to 1.2 minutes in three passing runs in a row (target: 3 minutes). axe found no lesser problem either. Ten faults planted in a temporary copy, among them the sheet's focus return and an English 404 text on every language, were all caught
- **Deviations recorded during implementation:**
  - The helpers and the guard of 32a grew: `Workspace` has the panes, settings and `openArtifact`, and `missingPath` lets a test visit one missing address without failing on the browser's own 404 message
  - A finished reload is not needed to test "before the first paint": the test reads the theme at the moment the page gets its body, as nothing can be drawn earlier
  - axe skips Base UI's focus guards: they have no name on purpose, so VoiceOver stays inside a popup
  - The phone number (D06) is searched for in the HTML of the three languages and in every script, not only in Contact
- **Tightened in the review:** the 44px check also covers links that look like buttons (it skips the "On this page" links and the email address), the sheet's focus test proves that Tab moves, and a new test covers a full tab strip: arrow keys, and the active tab scrolled into view

# Phase 34c — Chat-Only Inline Preview

## Status

Completed

## Goals

- **Which card previews:** in chat-only view (`viewOf(split) === 'chat'`, from `@split:` up), the artifact card of the **latest** assistant message that has an artifact becomes a live preview. That means the intro's Summary or an intent's artifact. Every older card stays the compact `ArtifactCard` it is today. Fallback answers have no card and change nothing
  - The preview shows once the answer is `done`. While it runs, the card area is the same as today
- **`src/components/chat/message-stream/assistant-message/ArtifactPreview.tsx`** (client), in place of `ArtifactCard` for that one message (D14):
  - **Head:** the existing card's file badge, the artifact title, and `projects.tsx · preview` in mono (file names are not translated). On the right, a secondary "Open in artifact view" button (`FileCode2` icon)
  - **Body:** the artifact's own view (`views[artifact]`, already passed to `Workspace`) on the `ground` surface. It is clipped to a new `--size-preview` token (360px, `22.5rem`) and fades out into the card at the bottom
  - **Footer:** a centred "Show all of `projects.tsx`" pill. It expands the body to its full height in place, and becomes "Show less", which collapses it again and scrolls the card's head back into view. The button carries `aria-expanded` and `aria-controls`
  - The clipped body is `inert`. Expanded, it is interactive (links, copy email, case studies), because the visitor asked to read it there
- **"Open in artifact view"** (decided at spec time): turns the canvas back on at its last open share (the split, not artifact-only) and opens that artifact as the active tab, through the same `onOpen` path Phase 35 uses for explicit opens
- **Citations stay as they are:** in chat-only view a citation chip still reopens the canvas and jumps there (Phase 35 / 27b). The preview doesn't take the jump
- **Duplicate anchors:** the collapsed canvas stays mounted (`@split:hidden`), so a preview of the same artifact renders its section ids twice. The preview must not break the anchor jump, the hash open or Everything's "On this page" links:
  - Anchor lookups stay scoped to their own scroll root
  - Wherever an id is looked up document-wide, the canvas copy wins
  - Pick the least invasive fix while building (for example, the preview drops ids through a wrapper prop, or lookups move to `root.querySelector`), and record it
- **Leaving chat-only** (a toggle, a drag or an explicit open): the preview turns back into the compact card. Its expanded state resets
- **Mobile is unchanged:** below 760px every card stays "Open ↑" with the sheet
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. These are drafts to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `chat.card.preview` | preview | önizleme | aperçu |
  | `chat.card.openInArtifactView` | Open in artifact view | Artifact görünümünde aç | Ouvrir dans la vue artefacts |
  | `chat.card.showAll` | Show all of {file} | {file} dosyasının tamamını göster | Tout afficher de {file} |
  | `chat.card.showLess` | Show less | Daha az göster | Afficher moins |

  `{file}` is the untranslated file name, rendered in mono.

## States

| Message | Chat-only view | Split / artifact-only | < 760 |
| --- | --- | --- | --- |
| Latest with an artifact, `done` | preview, clipped 360px with a fade | compact card | compact card, "Open ↑" |
| Latest, expanded | full height, interactive, "Show less" | — | — |
| Older with an artifact | compact card | compact card | compact card |
| Answer running | as today (no card yet) | as today | as today |

## Out of Scope

- Previews for older messages
- A citation jumping inside the preview instead of the canvas
- Any change to the compact card or the sheet

## Notes

- Scope: the inline preview of the latest artifact in chat-only view, its expand, and its open-in-canvas action
- Depends on: Phase 34a (`viewOf`), Phase 24 (`ArtifactCard`, `MessageStream`), Phase 27b (anchor jump, hash), Phase 20 (Everything's page nav)
- Decided at spec time (developer, via questions):
  - **"Open in artifact view"** reopens the split at the last share (like other explicit opens), not artifact-only
- Decided at spec time (defaults, change before `/feature load` if you disagree):
  - **"Show all" expands in place** and toggles to "Show less". D14 shows only the expand, and in-place reading fits a chat-only visitor
  - **Clipped body is `inert`**, so a hidden link isn't focusable behind the fade. Expanded, it is live
  - **Reuse `views`:** the preview renders the same server-rendered node as the canvas, so no content is copied and Hard Constraint 2 holds
- Constraints:
  - Hard Constraint 7: the preview shows the final content at once; the fade is static. Reduced motion changes nothing
  - Accessibility: the live region still announces the reply once; the preview body is not inside the announced text. Focus stays on "Show all" / "Show less" across the toggle
  - Tokens only (`--size-preview`, `ground`, `card`, `line`); the fade is a gradient from the card token, checked in both themes
  - One component per file, `React` first import, template structure, `@/` imports, comments 75 characters at most
  - Hard Constraint 11: the four keys in EN, TR and FR
- References: `context/screenshots/claude-design/desktop/d14-chat-view-only-*`; `context/docs/design-handoff.md` § View toggles
- Verification:
  - `npm test` (message keys; a pure "latest artifact message" selector, if added to `src/lib/chat/`, gets tests: intro only, after an intent, a fallback last, several answers), `npm run lint` and `npm run build` pass
  - Production build, at 1024, 1280 and 1920px, in light and dark, in EN plus TR and FR, with no console errors:
    - Chat-only on load: the intro shows the Summary preview with the fade. Ask for projects: the new answer previews and the intro card turns compact
    - "Show all" expands, then links and the case study work inside it; "Show less" collapses and keeps the card in view
    - "Open in artifact view" brings the canvas back at the last width with that tab active
    - A citation reopens the canvas and the ring plays on the canvas copy. `#projects` and Everything's "On this page" links still land in the canvas
    - Tab through the chat: no focus stops inside the clipped preview
    - A fallback answer last: the previous artifact answer keeps its preview
    - Toggle to the split: the preview turns back into the compact card
    - 375: compact "Open ↑" cards only

**Deviations recorded during implementation**

- Duplicate anchors needed no code: anchors are `data-anchor` attributes, not ids, and every lookup (`scrollToAnchor` for citations and "On this page", `useAnchorJump`) is already scoped to its own root; the hash opens by artifact id. A preview repeating the canvas's content creates no duplicate ids and steals no jump
- Added a pure selector `latestArtifactAnswer(messages, chat)` in `src/lib/chat/answers.ts`. It only counts finished answers, so the previous preview stays until a new answer is done, then moves; a fallback last leaves it in place
- `MessageStream` takes an optional `previews` prop (the artifact views, or `null`); `Workspace` passes `views` only when `isSplit && view === 'chat'`. It is optional so the dev canvas preview route needs no change. `AssistantMessage` takes `preview` and renders `ArtifactPreview` in place of `ArtifactCard`
- Token: `--preview-height` (22.5rem, `@theme static`, used as `max-h-(--preview-height)`), following the existing `--sheet-height`, instead of `--size-preview`
- `chat.card.showAll` wraps the file name in a `<code>` tag (rendered mono through `t.rich`), like `chat.slash.noMatch`: "Show all of `<code>{file}</code>`", TR "`<code>{file}</code>` dosyasının tamamını göster", FR "Tout afficher de `<code>{file}</code>`"
- "Show less" collapses through `flushSync`, then scrolls the card's head into view, so the scroll aims at the final layout
- The fade is a gradient from transparent to `card` over the bottom of the `ground` body; checked in both themes
- Environment: the Playwright browser throttles animation frames until `bringToFront`, so smooth scrolls (this collapse, "On this page") looked broken there; with the page in front both land correctly
- Review: "Open in artifact view" ends chat-only view, so the preview unmounted with focus on its button and focus fell to `<body>`. `AssistantMessage` now flags an open from the preview and focuses the compact card that replaces it (`ArtifactCard` takes a `ref`). Verified: focus lands on the "Showing" card with the canvas back
- Review: the file badge, title and file-name classes the preview shared with `ArtifactCard` moved to a sibling `assistant-message/styles.ts` (`FILE_BADGE`, `CARD_TITLE`, `CARD_FILE`)
- Tests: `latestArtifactAnswer` in `answers.test.ts` (8 tests: intro only, after an intent, several answers, a fallback last, an answer still running, an intent that no longer resolves, none, and every real intent in each locale). Full suite: 478 tests
- Verified on a production build (`next start -p 3001`):
  - Chat-only on load: the intro shows the Summary preview, clipped at 360px with the fade, "Open in artifact view" and "Show all of `summary.tsx`". After asking for projects, `projects.tsx` previews and the intro card turns compact
  - Shift+Tab from "Show all" skips the clipped body (no focus stop inside). Expanded: 2645px, not inert; the case study `<details>` opens inside. "Show less" collapses, the head lands at the top of the list and focus stays on the button
  - A fallback answer last keeps the projects preview
  - A citation reopens the canvas and the ring plays on the canvas copy; the preview turns back into the compact card. "Open in artifact view" reopens the split at the last width (512px chat) with `projects.tsx` active. `#everything` opens in the canvas and "On this page" → Projects lands at the top
  - TR and FR (dark): head button, "· önizleme"/"· aperçu", and "Show all" are translated; nothing overflows. 1920: the card follows the 760px chat column (682px)
  - 375: no preview; the compact "Open ↑" card shows. No console errors. Screenshots in `.playwright-mcp/p34c-*.png`

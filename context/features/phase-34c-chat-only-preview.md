# Phase 34c — Chat-Only Inline Preview

## Status

Not Started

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

# Phase 35 — Resizable Split

## Status

Completed

## Goals

- **Spec docs first** (a spec change, before any code):
  - `context/project-overview.md`: add a feature section **L) Resizable Split (desktop)** with the behaviour below, and a line in § K that Phase 34 builds its views on this split
  - `context/theme.md` § Layout: the Desktop line becomes "chat pane **40% by default**, at least 340px; canvas at least 420px; a draggable divider between them". The 1536 breakpoint line drops "the chat pane stops at 600px". Add the divider to § Motion (no motion) and § States (a "Resizing the split" block)
- **Tokens** in `src/app/globals.css`: add `--container-canvas-min: 26.25rem` (420px). Remove `--container-chat` (600px), which nothing uses once the max is gone. `--container-chat-min` (340px) stays
- **Pure split rules** in `src/lib/layout/split.ts`, no React and no DOM, with `split.test.ts` beside it:
  - `SplitState = { share: number; collapsed: 'chat' | 'canvas' | null }`. `share` is the chat's fraction of the row (0–1). `DEFAULT_SPLIT` is `{ share: 0.4, collapsed: null }`
  - `fromPointer(x, rowWidth, state)` returns the next state for a pointer at `x` px from the row's left edge. Between the minimums the share follows the pointer. Past a pane's minimum the divider stops at that minimum until the pointer is `COLLAPSE_SLACK` past it, then that pane collapses. Coming back past the threshold reopens it at its minimum
  - `fromKey(key, shiftKey, rowWidth, state)` covers ← → (`KEY_STEP`, ×5 with Shift), Home (chat at its minimum), End (canvas at its minimum) and Enter (reset). An arrow at a pane's minimum collapses that pane; the opposite arrow reopens it at its minimum. Unhandled keys return `null`
  - `restore(state, lastOpen)` reopens a collapsed pane at the last share it had before collapsing, or the default
  - `renderedShare(state, rowWidth)` gives the share the CSS clamp actually draws (used for `aria-valuenow`)
  - Minimums come in as px, read from the tokens, so the pure code holds no magic numbers. `KEY_STEP` (0.02) and `COLLAPSE_SLACK` (half the pane's minimum) are named constants
- **`src/hooks/use-split.ts`** (client): holds `SplitState` and the last open share in `useState`. It returns the state and `{ setFromPointer, setFromKey, reset, restoreChat, restoreCanvas }`. Nothing is stored between visits: every visit starts at 40/60 (decided at spec time)
- **`src/components/workspace/split-layout/SplitDivider.tsx`** (client): the handle between the panes, following the WAI-ARIA window splitter pattern
  - `role="separator"`, `aria-orientation="vertical"`, `aria-controls` pointing at the chat pane, `tabIndex={0}`, an accessible name from `messages/`
  - `aria-valuemin={0}`, `aria-valuemax={100}`, `aria-valuenow` (rendered chat share in %), and an `aria-valuetext` that reads "40% chat", "Chat hidden" or "Artifacts hidden"
  - **Pointer:** `pointerdown` captures the pointer (`setPointerCapture`). Moves write the width straight to a CSS variable on the row through a ref, so a drag doesn't re-render `Workspace`. `pointerup` commits the state. While dragging: `touch-action: none`, no text selection, and `col-resize` on the root. A collapsed pane's divider shows `e-resize` or `w-resize`
  - **Double-click** and **Enter** reset to 40/60 and reopen a collapsed pane
  - **Look:** a 1px `line` hairline, which takes over from `ChatPane`'s `@split:border-r`. On hover and while dragging it becomes 2px `line-strong`. Keyboard focus shows the accent focus ring. The invisible hit area is 8px on fine pointers and 44px on coarse pointers, centred on the line. Only `color` and `background-color` transition; there is no width animation
  - Rendered only at `@split:` (760px and up); below that there is no divider
- **`src/components/workspace/SplitLayout.tsx`**: becomes the row that owns the split
  - The chat width is `clamp(var(--container-chat-min), var(--chat-share), calc(100% - var(--container-canvas-min)))`, so a window resize needs no JS. `--chat-share` defaults to 40%, and the value set at run time goes through `style=`
  - Takes `split` state and its actions from `Workspace` and renders `SplitDivider` between the two slot wrappers
  - A collapsed pane's wrapper is `@split:hidden`, so it leaves the tab order and the accessibility tree but stays mounted (state, scroll, the live region). The other pane takes the full row and the divider sits at that edge. Below 760px both wrappers ignore `collapsed`, and the mobile layout is unchanged
- **Panes adapt to their width:**
  - **Chat:** with no max any more, the message list and the composer sit in a centred `max-w-reading` (760px) column inside the chat pane. The context bar keeps the full pane width. `ChatPane` drops its `@split:border-r`
  - **Canvas:** already adapts. Its column caps at 760px, and the cards switch layout through their own `@card` container queries. Check the tab strip and the canvas header at the 420px minimum; fix any overflow there
- **Collapsed panes come back when needed:**
  - **Canvas collapsed:** an explicit open reopens it. That means an artifact card, a citation, the hash, the header shortcuts (Show everything, Contact) and the Summary's Ask next opens, all through `useOpenArtifact` or `onCite`. An answer that opens its own artifact when it finishes does not reopen the canvas, because the user chose to hide it. Its card in the chat still offers the open
  - **Chat collapsed:** `/` (the `useSlashShortcut` path) reopens the chat, then focuses the composer once it is shown
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. These are drafts to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `workspace.split.resize` | Resize chat and artifacts | Sohbet ve artifact panellerini yeniden boyutlandır | Redimensionner la discussion et les artefacts |
  | `workspace.split.value` | {percent}% chat | %{percent} sohbet | {percent} % discussion |
  | `workspace.split.chatHidden` | Chat hidden | Sohbet gizli | Discussion masquée |
  | `workspace.split.canvasHidden` | Artifacts hidden | Artifact'ler gizli | Artefacts masqués |

## States

| State | Chat | Divider | Canvas |
| --- | --- | --- | --- |
| < 760 | full width | none | hidden (sheet on mobile) |
| Default (each visit) | 40%, at least 340px | 1px line at the chat's edge | the rest, at least 420px |
| Dragged | follows the pointer between the minimums | 2px `line-strong` while dragging | the rest |
| Past a minimum, within the slack | held at its minimum | stays put | held at its minimum |
| Chat collapsed | hidden, still mounted | at the left edge | full row, column 760px centred |
| Canvas collapsed | full row, messages in a centred 760px column | at the right edge | hidden, still mounted |
| Keyboard focus | — | accent focus ring | — |
| Window resized | the CSS clamp keeps both minimums | moves with the clamp | — |

At 760px the minimums leave no room: 340 + 420 fills the row, so the only change there is collapsing a pane.

## Out of Scope

- **Phase 34's view toggle:** the header buttons, `⌘\` and `⌘⇧\`, the chat-only inline preview, the 1120px two-column artifact view, the floating composer and the 240ms pane transition. Phase 34 builds on this split. It decides how a collapse by dragging maps onto its views and whether the view choice is remembered
- Remembering the width between visits (declined at spec time)
- Animating the snap, the reset or the width
- Any change to the mobile layout or the sheet

## Notes

- Scope: the draggable divider, its keyboard path, the width limits and collapse, and both panes adapting to their width. One spec: the pure rules are small and are verified together with the divider that uses them
- Depends on: Phase 27 (Workspace wiring, `useOpenArtifact`, `onCite`, `useSlashShortcut`, `useAnchorJump`'s hidden-root check)
- Decided at spec time (developer, via questions):
  - **Limits:** minimums only. Chat at least 340px and canvas at least 420px, with no max. A wide chat keeps its content in a centred 760px column
  - **Not remembered:** every visit starts at 40/60. Project-overview's list of stored items does not change
  - **Collapse:** dragging past a minimum snaps that pane closed. This overlaps Phase 34, which takes over the mapping to its views
  - **Reset:** double-click and Enter return to 40/60
- Decided at spec time (defaults, change before `/feature load` if you disagree):
  - **Bespoke, no library:** pointer events and CSS, per D01 (the canvas stays bespoke) and D02 (CSS only); no new dependency
  - **Collapse threshold:** `COLLAPSE_SLACK` is half the pane's minimum (170px for the chat, 210px for the canvas), like VS Code's sidebar
  - **Keyboard collapse:** an arrow pressed at a minimum collapses; Enter resets (the APG pattern uses Enter to collapse, but here a reset is more useful, and collapsing stays one arrow press away)
  - **What reopens a pane:** explicit opens reopen the canvas, and `/` reopens the chat. Answers finishing do not reopen anything
  - **Share, not px:** the state is a share, so a window resize keeps the proportion, and the CSS clamp enforces the px minimums
- Constraints:
  - D02: CSS only and no motion library. Nothing animates here, so reduced motion needs no extra path; confirm it anyway
  - No inline styles except the run-time `--chat-share` value (coding standards § Styling)
  - Tokens only (`bg-line`, `bg-line-strong`, the accent focus ring); no raw px in classes. Minimums come from the `--container-*` tokens
  - Focusable controls use `transition-[color,background-color]` (coding standards § Motion & Accessibility)
  - `'use client'` only on `SplitDivider` and the hook; `SplitLayout` is already inside the client `Workspace`
  - One component per file, `React` first import, template structure, `@/` imports, comments 75 characters at most
  - Hard Constraint 6: no horizontal page scroll; `min-w-0` stays on both slots. Hard Constraint 11: the four new keys in EN, TR and FR
  - Hard Constraint 5: the composer stays reachable. `/` reopens a collapsed chat
  - Mobile is first-class: below 760px nothing changes
- References: `context/features/phase-12-split-workspace-layout.md` (the split this replaces, and its tokens); WAI-ARIA APG "Window Splitter" pattern; `theme.md` § Layout and § Accessibility (44px coarse targets, focus ring)
- Verification:
  - `npm test` (`split.test.ts`: pointer within, at and past each minimum, collapse and reopen thresholds, every key including Shift, `restore`, `renderedShare` against the clamp; message keys), `npm run lint` and `npm run build` pass
  - Production build (`next start`), at 375, 760, 1024, 1280 and 1920px, in light and dark, in EN plus TR and FR (accessible names and value text), with no console errors:
    - 375: no divider; the layout matches Phase 27
    - 1280: drag the divider both ways. The panes follow the pointer, and both stop at their minimums (340px and 420px). Past the slack the pane collapses; dragging back reopens it at its minimum
    - The page never scrolls sideways or down while dragging. No text is selected, and the cursor stays `col-resize` over the panes
    - Double-click resets to 40/60 from a dragged state and from both collapsed states
    - Keyboard: Tab reaches the divider and shows the focus ring. ← → step 2% and Shift moves 10%. Home and End go to the minimums. An arrow at a minimum collapses, and Enter resets. A screen reader reads the name and the value text (check the accessibility tree)
    - Chat wide (canvas at its minimum): messages and the composer stay in a centred 760px column. Canvas at 420px: the tabs and the header don't overflow, and the cards stack (`@card`)
    - Canvas collapsed: an artifact card, a citation (the ring plays), `#projects`, Show everything and Contact each reopen it. A new chip answer finishes with the canvas still hidden
    - Chat collapsed: `/` reopens the chat and focuses the composer
    - Window resize from 1920 to 800px after a drag: the minimums hold and nothing overflows. Below 760px a collapsed pane shows again as mobile
    - Coarse pointer emulation: the hit area is 44px, and a touch drag works without scrolling the page
    - Reduced motion: nothing changes, since nothing animates

**Deviations recorded during implementation**

- Pure API: `fromPointer(x, bounds)` and `fromKey(key, shiftKey, bounds, state)` take a `SplitBounds` object (`{ row, chatMin, canvasMin }` px), and `fromPointer` needs no state. `restore(state, lastOpen)` became `reopen(state, pane, lastOpen)`, so only the named pane reopens
- A pane at its minimum is stored as share `0` (chat) or `1` (canvas), and the CSS clamp draws the real minimum at any width. A minimum stored as a fraction drifted whenever the row width changed (the page scrollbar toggling), so an arrow at the minimum stepped instead of collapsing
- `useSplit` returns `{ split, commit, reopenPane }`. `SplitDivider` calls the pure rules and commits the result, so the hook holds no pointer or key logic. `lastOpen` updates on every commit that leaves both panes open
- A drag commits on `pointerup` and only if the pointer moved. Committing on `lostpointercapture` fired after `dblclick` and overwrote the reset. Review added `lostpointercapture` back as a fallback end (a no-op after `pointerup`), so a capture lost mid-drag can't leave `data-split-drag` and its `col-resize` cursor on `<html>`
- Minimums are read in the browser from `--container-chat-min` and `--container-canvas-min` on `:root`, times the root font size
- Added: while the canvas is collapsed, `Workspace` passes `activeTab={null}` to the message stream, so artifact cards say "View", not "Showing" (existing copy, no new keys)
- `/` reopens the chat through a new `onReveal` callback on `useSlashShortcut` (a Composer prop). `Workspace` commits the reopen with `flushSync`, so the input is visible before it takes focus
- The Summary's Ask next buttons ask a question rather than open an artifact, so they don't reopen the canvas (it is visible whenever they're used). Review found the reverse problem: with the chat collapsed, an Ask next answer streamed into a hidden chat. `shortcuts.ask` in `Workspace` now reopens the chat first, as Phase 34's floating composer will
- `context/docs/design-handoff.md` still says "max 600px". It is the design source and was left as is; `theme.md` ranks above it and now carries the new limits
- `split.test.ts` (written in `/feature test`, 25 tests) covers `clampShare` (including crossed bounds), `renderedShare`, `shareToCss`, `fromPointer` on both sides of each minimum and slack threshold, every key (Shift, Home, End, Enter, unhandled keys), collapse and reopen by arrow, a held minimum surviving a row-width change, and `reopen`. Full suite: 443 tests
- Pre-existing, not fixed: the Summary's "N more" `sr-only` spans sit outside any positioned ancestor and make the page scroll, which adds a 15px scrollbar. The row measures 1265px at a 1280px viewport, and at exactly 760px the shell is 745px, so the mobile layout shows
- Environment: `npm test` fails every suite from Git Bash ("reading 'config'") and passes from PowerShell (418 tests)
- Verified on a production build (`next start -p 3001`):
  - Drag at 1280px both ways: both minimums hold (340 and 420px), panes collapse past the slack, and dragging back reopens at the minimum. Double-click resets from a dragged state and from both collapsed states; a plain click changes nothing
  - While dragging: `col-resize` over the panes, no text selection, and no page scroll
  - Keyboard: ← → 2%, Shift 10%, Home and End, an arrow at a minimum collapses and the opposite one reopens, Enter resets. The focus ring is on the divider. Name and value text are right in EN, TR ("%40 sohbet", "Sohbet gizli", "Artifact'ler gizli") and FR ("40 % discussion", "Discussion masquée", "Artefacts masqués")
  - Canvas collapsed: a chip answer finishes with it still hidden. An artifact card, a citation (the ring plays), `#contact`, Show everything and Contact each reopen it
  - Chat collapsed: `/` reopens it and focuses the composer
  - Widths: 1920px keeps a centred 760px chat column; 1920 → 800px after End keeps 365 + 420px; 375 and 360px show a collapsed pane again as mobile, with no horizontal scroll
  - The canvas at 420px truncates its header title with an ellipsis, and the tabs fit
  - Coarse pointer (touch emulation, 1024px): the hit area is 44px, and a touch drag resizes without scrolling the page
  - Reduced motion: no transitions on the divider. Light and dark screenshots in `.playwright-mcp/p35-*.png`
  - No console errors from this build

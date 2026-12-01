# Phase 12 — Split Workspace Layout

## Status

Completed

## Goals

- **Layout tokens** in `src/app/globals.css`: the chat pane's min and max width (340px and 600px) as named theme tokens next to `--container-split` and `--container-reading`, so no width is a magic number. The 40% share stays a utility (`w-[40%]` or a token, whichever reads better)
- **`src/components/workspace/SplitLayout.tsx`** (server): replaces the empty `<main>` in `src/app/[locale]/page.tsx`. It takes `chat` and `canvas` slots (`ReactNode`) and lays them out in a row that fills the shell under the header (`min-h-0 flex-1`)
  - From 760px (`@split:`, a container query on the existing shell `@container`): chat pane **40%**, clamped to 340–600px; the canvas takes the rest (`flex-1 min-w-0`)
  - Below 760px: one column with the chat at full width; the canvas slot is `hidden`. It stays in the DOM so the server HTML is unchanged, and Phase 14 shows artifacts in the sheet
- **`src/components/workspace/ChatPane.tsx`** (server): `<section>` with an accessible name, `bg-pane`, a 1px `border-line` on its right edge from 760px. It is a column of three rows:
  - top: a `contextBar` slot (`shrink-0`)
  - middle: the **message scroll region** (`min-h-0 flex-1 overflow-y-auto overscroll-contain`), the only part that scrolls. Its inner column sits at the bottom with `mt-auto`, so a short conversation is bottom-anchored and a long one still scrolls from the top
  - bottom: an optional `footer` slot (`shrink-0`), pinned for the composer (Phase 26). Nothing is rendered when no footer is passed
- **`src/components/workspace/CanvasPane.tsx`** (server): `<section>` with an accessible name, `bg-ground`, with one **canvas scroll region** (`min-h-0 flex-1 overflow-y-auto overscroll-contain`). Inside it the content column is capped at **760px** (`max-w-reading`), centred, with 28px block and 32px inline padding, and children stack with 16px gaps. Empty in this phase; Phase 13 adds tabs, the header and the empty state above or inside it
- **Context bar moves into the chat pane**: the page passes `<ContextBar>` to `ChatPane`'s `contextBar` slot instead of rendering it across the full width (decided at spec time, see Notes). Below 760px the chat pane is the full width, so the mobile bar looks as it does now. `ContextBar` itself does not change; its `@split:` queries still resolve against the shell
- **Keyboard scrolling**: each scroll region has `tabIndex={0}` and the accent focus ring, so it can be scrolled with arrow keys while it holds no focusable content (axe `scrollable-region-focusable`)
- **UI copy** (accessible names only) in `messages/{en,tr,fr}.json`, same keys in all three. These are drafts to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `workspace.panes.chat` | Chat | Sohbet | Discussion |
  | `workspace.panes.messages` | Messages | Mesajlar | Messages |
  | `workspace.panes.canvas` | Artifacts | Artifact'ler | Artefacts |

## States

| Shell width | Chat pane | Canvas pane |
| --- | --- | --- |
| < 760 | full width · context bar (disclosure line) · messages · footer slot | hidden (`display: none`) |
| 760–1499 | 40%, min 340px · context bar (loaded + area pills) · messages · footer slot | the rest · content column up to 760px, centred |
| ≥ 1500 | stops at 600px | grows; content stays at 760px, centred |

At 760px the clamp gives a 340px chat pane and a 420px canvas.

## Out of Scope

- Tabs, the canvas header, the generating skeleton and the empty state (Phase 13); the bottom sheet (Phase 14)
- Messages, the composer and the desktop disclosure line under it (Phases 24–26); scrolling a new answer to its start (Phases 24 and 27)
- The view toggle and its pane-width transition (Phase 34). The layout should still allow it later: the chat width is one class on one element, not spread across parts
- A client `Workspace` holding state (Phase 21 reducer, Phase 27 wiring). Every part here stays a server component

## Notes

- Scope: the regions under the header (split row, two panes, scroll regions, breakpoint) with no content inside them
- Depends on: Phase 11 (shell `@container`, `Header`, `ContextBar`, `--container-split`)
- Decided at spec time: **the context bar sits inside the chat pane, not across the full width.** Screen `d01-initial-load-light.png` shows it only over the chat, with the canvas starting at the same height (where Phase 13 puts the tab strip). `theme.md`'s "context bar under the header" still holds, since it is under the header in the chat column. If you want it full width instead, change this goal before `/feature load`
- Decided at spec time: the canvas is hidden with CSS below 760px, not unmounted, so there is no hydration mismatch and no client code. Container queries stay on the shell; the panes do not become containers in this phase
- Names: `SplitLayout`, `ChatPane` and `CanvasPane` are top-level in `src/components/workspace/` (matching "split layout, canvas" in project-overview § Architecture). The page composes them through slots, so none of them imports another, and Phase 27's client workspace can reuse all three
- References: `context/docs/design-handoff.md` § Layout rules and § Breakpoints; `theme.md` § Layout (Shell, Breakpoints, Desktop, Chat, Mobile); screens `d01-initial-load-*` (split, pane colours, divider) and `m01-initial-load-summary-not-auto-opened-light-dark.png` (single column)
- Constraints:
  - `100dvh` shell; the page never scrolls, only the message list and the canvas body do (theme.md § Layout)
  - No horizontal page scroll at 360px (Hard Constraint 6); `min-w-0` on flex children so long content cannot widen a pane
  - Server components only; `'use client'` nowhere in this phase
  - Tokens only (`bg-pane`, `bg-ground`, `border-line`); no raw widths or hex; one component per file, `React` first import, template structure
  - Accessible names come from `messages/` in EN, TR and FR (Hard Constraint 11); the focus ring on scroll regions uses `transition-[color,background-color]` rules like other controls
- Verification:
  - `npm test` (messages keys), `npm run lint`, `npm run build` pass
  - For the browser checks, put **temporary filler** in both slots (e.g. 40 tall blocks in the messages region and the canvas, then a single short block) and remove it before commit
  - `next dev` at 375, 760, 1024, 1280, 1536 and 1920px, light and dark, EN plus TR and FR (accessible names), no console errors:
    - 375: one column; context bar shows the disclosure line; the canvas is absent; no horizontal scroll at 360px
    - 760: chat pane is 340px, canvas 420px, with a 1px divider; the context bar shows the area pills inside the chat pane only
    - 1280: chat is 40% (512px); canvas content column is centred with 28/32px padding
    - 1536 and 1920: chat stops at 600px; canvas content stays at 760px, centred
    - With filler: the page itself never scrolls (`document.scrollingElement.scrollHeight === innerHeight`); messages and canvas scroll independently; a single short block sits at the bottom of the message region
    - Header and context bar stay fixed while either region scrolls; the footer slot (temporary filler) stays pinned at the bottom
    - Keyboard: Tab reaches each scroll region with the accent ring, and the arrow keys scroll it
    - Mobile emulation: `100dvh` holds when the browser toolbar shows and hides, with no gap and no page scroll
    - Reduced motion: nothing here animates; confirm nothing changes

**Deviations recorded during implementation**

- Tokens are `--container-chat-min: 21.25rem` (340px) and `--container-chat: 37.5rem` (600px), used as `@split:min-w-chat-min @split:max-w-chat`; the 40% share is `@split:w-2/5`
- `SplitLayout` owns the chat width on its slot wrapper (one element, as Phase 34 needs); `ChatPane` and `CanvasPane` fill their wrapper
- The 760px canvas cap includes the 28/32px padding (`max-w-reading` on the padded column), so sections are at most 696px wide
- Scroll regions draw the focus ring inside (`focus-visible:-outline-offset-2`): the shell's `overflow-hidden` clipped the default 2px outer ring. Shared as `SCROLL_REGION` in `workspace/styles.ts`
- Only the message region has `role="region"` and a name; the canvas scroll region is focusable but unnamed, since its `<section>` already carries "Artifacts" and a second landmark would repeat it
- Verification ran on a production build (`next start -p 3002`): the dev server on 3000 served stale CSS without the new tokens (as in Phase 11), and port 3001 was held by a leftover `next start` from Phase 11, left running
- Not verified: the `100dvh` behaviour as a mobile browser toolbar shows and hides, which Playwright cannot emulate; check on a real phone
- Verified: 360, 375, 760 (340 + 420), 1024 (410 + 614), 1280 (512 + 768) and 1920px (600 + 1320, column 760 centred); light and dark; EN, TR, FR accessible names; page never scrolls and no horizontal scroll at 360px; message and canvas regions scroll independently with header and context bar fixed; footer slot pinned; one short block bottom-anchored; Tab reaches both regions with the accent ring and PageDown/ArrowDown scroll them; no console errors from the feature

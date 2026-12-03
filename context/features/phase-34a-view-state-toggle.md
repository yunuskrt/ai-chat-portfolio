# Phase 34a — View State & Header Toggle

## Status

Completed

## Goals

- **Spec docs first** (a spec change, before any code):
  - `context/project-overview.md` § K: add that the view is the split's collapsed pane (a drag past a minimum switches the view too); the width still resets to 40/60 on every visit. § L: the line "the width is not remembered" gains "(the view is, see K)"
  - `context/theme.md` § States: add a "View toggle" block with the rules below. § Motion already has the 240ms / 80ms line
  - `context/coding-standards.md` § Security: `dangerouslySetInnerHTML` also allows the static view script (`VIEW_SCRIPT`), a constant with no content or user data, like `THEME_SCRIPT`
- **Pure view rules** in `src/lib/layout/view.ts`, no React and no DOM, with `view.test.ts` beside it:
  - `WorkspaceView = 'both' | 'chat' | 'artifact'`, `DEFAULT_VIEW = 'both'`
  - `viewOf(state: SplitState)`: `collapsed: null` → `'both'`, `collapsed: 'canvas'` → `'chat'`, `collapsed: 'chat'` → `'artifact'`
  - `toggleView(view, pane: SplitPane)`: turns that pane on or off. Turning off the last pane that's on returns the view unchanged (at least one stays on)
  - `isLastOn(view, pane)`: true when `pane` is the only one on (drives `aria-disabled`)
  - `parseView(raw: string | null)`: anything unknown → `DEFAULT_VIEW`
  - `VIEW_STORAGE_KEY`, `VIEW_ATTRIBUTE` (`data-view` on `<html>`) and `VIEW_SCRIPT`: a pre-paint inline script that reads storage and sets the attribute for `'chat'` and `'artifact'`, wrapped in `try`, built like `THEME_SCRIPT` in `src/lib/theme/preference.ts`
- **One state for drag and view** (decided at spec time): the view is not a second state. It is `viewOf(split)`.
  - `src/hooks/use-split.ts` gains `setView(view)`. It collapses a pane, or reopens it at the last open share through `reopen()`. Every commit whose `collapsed` changes, whether from a drag, a key, a button, a shortcut or an explicit open, writes the view to `localStorage` (`try/catch`; a refusal keeps it for the session) and syncs `data-view` on `<html>`
  - The first client render starts from the stored view, so the hook reads storage the way `useThemePreference` does (`useSyncExternalStore` with a `'both'` server snapshot, or an equivalent that doesn't mismatch on hydration). The share always starts at `DEFAULT_SPLIT.share`
  - **No flash on load:** `VIEW_SCRIPT` runs in the locale layout beside `ThemeScript`. Until hydration, `SplitLayout` hides the right pane from the `<html data-view>` attribute, at `@split:` only, so a stored chat-only view never paints the split first. No transition runs on load
- **`src/components/workspace/header/ViewToggle.tsx`** (client), in `Header` before `HeaderShortcuts`, and only from `@split:` up:
  - A segmented pair of icon buttons in the `ThemeToggle` style: Chat view (`MessageSquare`) and Artifact view (`FileCode2`, or the closest lucide icon), each with `aria-pressed` and an accessible name from `messages/`
  - The only pressed button is `aria-disabled` (not `disabled`, so it stays focusable), with `aria-describedby` pointing at the "at least one view stays on" text. Clicking it does nothing
  - A kit `Tooltip` gives the name and the shortcut (`⌘\` on Apple platforms, `Ctrl+\` elsewhere; the key text is an identifier and is not translated)
  - It reads the view and calls `setView` through `WorkspaceActionsContext`, which gains `view` and `setView`, the way `HeaderShortcuts` reads `open`. The header stays a server component
  - Followed by the existing `DIVIDER` hairline, as in D14
- **Shortcuts** in `src/hooks/use-view-shortcut.ts` (client), mounted by `Workspace`:
  - `⌘\` / `Ctrl+\` toggles the chat. `⌘⇧\` / `Ctrl+Shift+\` toggles the artifacts. They match on `event.code === 'Backslash'`, so Shift doesn't change the key. A last-on toggle is a no-op that still calls `preventDefault`
  - They work from a text field too, as editor shortcuts do. They are off below 760px (`useIsSplit`) and while the mobile sheet is open
  - When a toggle hides the pane that holds focus, focus moves to the toggle button that was pressed (or stays on it), never to `<body>`
- **Pane motion** on a toggle (buttons and shortcuts only):
  - The pane width eases over `--duration-view` (240ms, `cubic-bezier(0.4, 0, 0.2, 1)` per theme.md "otherwise"), then the newly shown pane's content fades in after `--delay-view-fade` (80ms). Add both tokens to `src/app/globals.css`
  - A drag, a key on the divider, an explicit open and the first load stay instant, as Phase 35 has them
  - The collapsed pane still ends `@split:hidden`, so it leaves the tab order and the accessibility tree once the motion ends
  - Reduced motion: an instant swap with no fade
- **Answers keep running while a pane is hidden:** an answer started before ⌘\ hid the chat streams on. The canvas shows its generating tab, and the reply waits in the chat. Nothing reopens on its own (Phase 35 rule)
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. These are drafts to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `workspace.view.label` | Views | Görünümler | Vues |
  | `workspace.view.chat` | Chat view | Sohbet görünümü | Vue discussion |
  | `workspace.view.artifact` | Artifact view | Artifact görünümü | Vue artefacts |
  | `workspace.view.lastOn` | At least one view stays on | En az bir görünüm açık kalır | Au moins une vue reste affichée |

## States

| View | Chat button | Artifact button | `collapsed` | Stored |
| --- | --- | --- | --- | --- |
| Both (default, first visit) | pressed | pressed | `null` | `both` |
| Chat only | pressed, `aria-disabled` | not pressed | `'canvas'` | `chat` |
| Artifact only | not pressed | pressed, `aria-disabled` | `'chat'` | `artifact` |
| Dragged past the canvas minimum | same as Chat only | | `'canvas'` | `chat` |
| < 760 | no toggle; mobile layout; the stored view is kept for the next desktop visit | | ignored | unchanged |

## Out of Scope

- The artifact-only content (1120px, two columns, floating composer): Phase 34b. Until 34b lands, artifact-only uses Phase 35's collapsed-chat layout, and `/` reopens the chat as it does now
- The chat-only inline preview: Phase 34c
- Remembering the width (declined in Phase 35)
- Any change below 760px

## Notes

- Scope: the view model, its storage and pre-paint script, the header toggle, the shortcuts and the pane motion. One spec, as the pure rules are small and verified with the controls that use them
- Depends on: Phase 35 (`SplitState`, `useSplit`, `reopen`, `SplitLayout`), Phase 08 (the theme script pattern)
- Decided at spec time (developer, via questions):
  - **One state:** a drag-collapse is the view. The buttons, shortcuts and drag all write `split.collapsed`, and the view is remembered whichever way it was reached
- Decided at spec time (defaults, change before `/feature load` if you disagree):
  - **Pre-paint script:** a second static script, so a remembered view doesn't flash the split first (the same reason as Hard Constraint 13 for the theme)
  - **`event.code`:** matches the physical key next to Enter on every layout, like VS Code. Turkish Q and French AZERTY have no plain `\` key
  - **Shortcuts in text fields:** allowed, since `⌘`/`Ctrl` combinations don't type text
  - **Reopen width:** turning a pane back on uses the last open share (Phase 35's `lastOpen`), not 40/60
- Constraints:
  - Hard Constraint 5: the CV stays in the header, and Contact stays reachable in every view
  - Hard Constraint 13: no flash; check the stored view in both themes
  - D02: CSS only. Focusable controls transition `color` and `background-color` only; the width motion sits on the pane wrappers, not on a focusable control
  - Tokens only (`--duration-view`, `--delay-view-fade`); no raw ms or px in classes
  - `'use client'` only on `ViewToggle` and the new hook; `React` first import, template structure, `@/` imports, comments 75 characters at most
  - Hard Constraint 11: the four keys in EN, TR and FR
- References: `context/docs/design-handoff.md` § View toggles; `context/screenshots/claude-design/desktop/d14-*`, `d15-*` (header toggle states); `src/components/workspace/ThemeToggle.tsx` (segmented control)
- Verification:
  - `npm test` (`view.test.ts`: `viewOf`, every `toggleView` case including last-on, `isLastOn`, `parseView` on junk, `VIEW_SCRIPT` run in `vm` like `preference.test.ts`; message keys), `npm run lint` and `npm run build` pass
  - Production build (`next start`), at 375, 760, 1024 and 1280px, in light and dark, in EN plus TR and FR (accessible names, tooltip, last-on text), with no console errors:
    - 1280: the buttons toggle each view; the last one on is `aria-disabled` and does nothing. ⌘\ and ⌘⇧\ (Ctrl on Windows) do the same, also from the composer input
    - A drag past the canvas minimum shows chat-only in the toggle, and a reload keeps chat-only with no flash of the split and no transition. A drag back reopens and stores `both`
    - Every visit starts at 40/60 when both panes are on
    - Hiding the pane that holds focus leaves focus on the toggle
    - The width eases over 240ms and the content fades in after 80ms. Drag, an explicit open and load stay instant. Reduced motion: an instant swap
    - An answer started, then ⌘\: the canvas shows the generating tab, and toggling back shows the finished reply
    - 375: no toggle, and the shortcuts do nothing
    - `localStorage` refused (blocked in devtools): the toggle still works for the session, with no error

**Deviations recorded during implementation**

- Context API: `WorkspaceActionsContext` gains `view` and `toggleView(pane)`, not `setView`. The buttons only toggle; `Workspace` applies the pure `toggleView` and calls `useSplit().setView`
- `data-view` on `<html>` is removed once React renders the view instead of being kept in sync. A drag paints the row's `data-collapsed` directly, so a lingering attribute would hide a pane the drag had reopened. After hydration the row alone drives the layout
- `both` is stored as no key (`removeItem`), like the theme's `system`
- Added pure helpers to `view.ts`: `collapsedOf`, `isPaneOn`, `viewMotion` (which pane hides or shows) and `viewShortcut` (key matching, so it is unit tested). Shortcut matching uses the platform modifier only: `⌘` on Apple, `Ctrl` elsewhere
- Motion mechanism: the row carries a transient `data-motion` (`hide-chat`, `hide-canvas`, `show-chat`, `show-canvas`). A hide eases the width, then collapses once a timer of `--duration-view` ends. A show commits at once, and the chat coming back from `display: none` starts at width 0 through `@starting-style`. The fade is `--animate-view-fade`: `--duration-base` (200ms), delayed `--delay-view-fade` (80ms)
- Added `durationMs` to `src/lib/motion.ts` (tested): the production CSS minifier writes `240ms` as `.24s`, so a plain `parseFloat` gave a 0.24ms timer
- An explicit open during a hide cancels the hide (a pending-hide ref in `useSplit`). Without it, a citation clicked mid-motion reopened the canvas, then the timer collapsed it
- Added `src/hooks/use-is-apple.ts` (`navigator.platform`, false on the server) for the shortcut text and matching
- `ViewToggle` wraps its segmented group in a `hidden @split:block` div: `SEGMENTED_GROUP`'s own `inline-flex` overrode `hidden`, and the toggle showed at 375px
- `viewToggleSelector` lives in `src/components/workspace/shared.ts`, and `SplitLayout` exports `CHAT_SLOT_ID` and a new `CANVAS_SLOT_ID`. `Workspace` uses them to hand focus to the toggle when a shortcut hides the pane that holds it
- `ViewScript` is its own component beside `ThemeScript`, the same pattern
- Pre-existing, not fixed: at exactly 760px the page scrollbar leaves the shell at 745px, so the mobile layout (and no toggle) shows (noted in Phase 35)
- Review: `reopenPane` uses `reopen()` again, so it isn't left as dead code; it no longer depends on `share`, so `onOpen` stays stable across resizes
- Review: the toggle shows the view a running hide is heading to (`pendingView`, returned as `view`). Pressing the same toggle again during the 240ms cancels the hide, and the pane snaps back with no reverse ease. Before, a second press restarted the same hide. The pending-hide ref became this state
- Review: import order fixed in `Header.tsx` and `use-split.ts`. Re-verified on a production build: a reversal mid-hide, a header open and an open mid-hide, `/` reopening the chat, and a reopen at the dragged width (800px)
- Tests: `view.test.ts` and `motion.test.ts` (19 tests). Full suite: 462 tests
- Verified on a production build (`next start -p 3001`):
  - 1280: both buttons toggle; the last one on is `aria-disabled` with the "at least one view" description and does nothing. Tooltip reads "Chat view · Ctrl+\\"
  - Ctrl+\ and Ctrl+Shift+\ toggle from the composer input; hiding the chat hands focus to its toggle. ⌘ does nothing on Windows; the last-on shortcut is a no-op
  - Motion samples: hides and shows ease over about 240ms; the shown chat fades in from about 80ms
  - A drag past the canvas minimum stores `chat` and presses only Chat view; reload keeps it. A drag back stores nothing (`both`). A toggle reopens at the last width (692px); a fresh visit starts at 40/60 (506px)
  - No flash: with the JS bundles blocked, the inline script alone gives chat-only, artifact-only and split for each stored value. After hydration the attribute is gone, the row matches and no motion runs
  - Chat-only then Contact in the header: the canvas reopens instantly. Show everything clicked 80ms into a hide cancels it
  - An answer started, then Ctrl+\: the canvas shows the generating tab; the chat stays hidden when it finishes, and toggling back shows the reply
  - Reduced motion: an instant swap with no `data-motion`
  - TR and FR: group, button names and the last-on text are translated
  - 375: no toggle, shortcuts do nothing, the stored view is kept. 800px TR header fits with no overflow. Light and dark screenshots in `.playwright-mcp/p34a-*.png`. No console errors

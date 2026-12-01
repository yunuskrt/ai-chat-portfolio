# Phase 14 — Mobile Artifact Sheet

## Status

Completed

## Goals

- **Sheet state in `src/lib/chat/tabs.ts`**: `CanvasState` gains `sheet: ArtifactId | null`, the same field as `Workspace.sheet` in project-overview § Session state. `INITIAL_CANVAS` starts with `sheet: null`, since the Summary does not open by itself on mobile. Two pure functions:
  - `openSheet(state, id)`: does what `openTab` does, then sets `sheet = id`. The sheet and the desktop canvas share one state, so whatever the sheet shows is also the active tab
  - `closeSheet(state)`: sets `sheet = null` and leaves tabs and `seen` alone
- **Tests in `src/lib/chat/tabs.test.ts`**: opening a new or already open artifact in the sheet, switching artifacts from inside the sheet, closing it, and checking that the existing tab rules do not touch `sheet`
- **`src/hooks/use-canvas-tabs.ts`**: adds `openSheet` and `closeSheet` to `CanvasActions`
- **Breakpoint in script**: a `useIsSplit()` hook in `src/hooks/use-is-split.ts`, built on `matchMedia` with a named constant that matches `--container-split` (760px). When the layout crosses into the split view, `Workspace` calls `closeSheet`, and the canvas shows the same artifact as the active tab
- **`src/components/workspace/ArtifactSheet.tsx`** (client, bespoke look per D01): Base UI's `Dialog` handles the modal behaviour (focus trap, Esc, scroll lock, focus return), and the kit's `DialogRoot`, `DialogPortal`, `DialogBackdrop` and `DialogTitle` are reused where they fit. As drawn in `m07`:
  - **Scrim**: `bg-scrim` over the header and chat; tapping it closes the sheet
  - **Panel**: fixed to the bottom, full width, 88% of the viewport height as a named token, 22px top corners (`rounded-t-sheet`), `bg-pane`, with a decorative grabber (`line-strong`) at the top
  - **Head**: the translated title (`DialogTitle`, about 20px, semibold), the file name in mono and muted below it, and a secondary **Close** button with an `X` icon, 44px tall
  - **Chips**: one pill per open tab, in tab order, with file names in mono. The artifact on screen is filled ink with `aria-pressed="true"`; the others are outlined, and tapping one calls `openSheet` for it. The row scrolls sideways inside itself and is shown only when two or more files are open. The group is named with `workspace.canvas.tabs` ("Open files")
  - **Body**: its own scroll region in `bg-ground` with about 20px padding and 16px gaps, showing `views[sheet]`. Switching chips resets the scroll to the top
  - **Motion**: slides up in 320ms (`--duration-sheet`, `--ease-out`) and the scrim fades in 200ms. With reduced motion both appear at once (D02)
- **`Workspace`** renders `ArtifactSheet` with `open = sheet !== null && !isSplit`, the shared `views` and the actions. Nothing on the real page opens the sheet yet: artifact cards and citations arrive in Phases 24 and 27
- **`/dev/canvas`** gains an "Open in sheet" button per artifact, so the sheet can be exercised at 375px. The canvas frame stays as it is
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. This is a draft to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `workspace.sheet.close` | Close | Kapat | Fermer |

  The chips group reuses `workspace.canvas.tabs`; titles reuse `workspace.artifacts.*`

## States

| State | Sheet | Behind it |
| --- | --- | --- |
| Closed (`sheet: null`) | not rendered | chat usable |
| Open, one file | head and body, no chip row | scrim; chat inert |
| Open, two or more files | head, chip row (current filled), body | scrim; chat inert |
| Chip tapped | head, chips and body switch; scroll resets | unchanged |
| Esc, scrim tap or Close | slides out; focus returns to the opener | chat usable again |
| Viewport grows to 760px or more while open | closes | split view shows the same artifact as the active tab |

## Out of Scope

- What opens the sheet on the real page: artifact cards ("Open ↑", Phase 24) and citations (Phase 27); the header popover's Show everything and Contact (Phase 27)
- Swipe-to-close on the grabber; the grabber is decorative only
- Generating state in the sheet: on mobile the answer runs in the chat, and the sheet opens only from a finished answer (theme.md § States)
- Artifact content (Phases 15–20); the contact toast inside the sheet (`m08`, Phase 19)

## Notes

- Scope: the mobile bottom sheet with its chips, scrim, focus handling and close paths, driven by the shared canvas state, plus a dev trigger to exercise it
- Depends on: Phase 13 (`tabs.ts`, `useCanvasTabs`, `Workspace`, `/dev/canvas`), Phase 10 (kit `Dialog` parts, `Button`)
- Decided at spec time: **one state for canvas and sheet.** Opening an artifact in the sheet also opens and activates its tab, so desktop and mobile always agree. The chips are therefore the open tabs, and `INITIAL_CANVAS` keeps `summary` as an open tab even though the mobile sheet starts closed
- Decided at spec time: **the sheet uses Base UI's `Dialog` primitive for behaviour** (focus trap, Esc, focus return, scroll lock) under a bespoke look. D01 keeps the sheet's design bespoke; it does not require rewriting modal behaviour by hand
- Decided at spec time: **the breakpoint is read in script with `matchMedia`**, not only a container query. The sheet renders in a portal outside the shell, and a modal hidden only by CSS would leave the page inert. The shell spans the full viewport, so the media query and the 760px container query agree
- Decided at spec time: the chips include the current file, filled, as drawn in `m07`, rather than only the "other" files theme.md mentions
- References: screens `m07-bottom-sheet-projects-light-dark.png` (sheet, chips, scrim), `m04-answer-done-artifact-card-light-dark.png` (the card that will open it); theme.md § States: Mobile sheet; design-handoff § Accessibility ("sheet = modal dialog with focus trap and return")
- Constraints:
  - Every visible and accessible label in EN, TR and FR (Hard Constraint 11); titles translated, file names never
  - Tokens only (`bg-scrim`, `rounded-t-sheet`, `--duration-sheet`); the 88% height is a named token, not a literal
  - 44px targets for Close and chips; focus ring on every control; `transition-[color,background-color]` on controls; no horizontal page scroll at 360px (Hard Constraint 6)
  - `'use client'` only on files with hooks or events; one component per file (chips go to `artifact-sheet/SheetChips.tsx` if split out)
- Verification:
  - `npm test` (new sheet tests), `npm run lint`, `npm run build` pass
  - `/dev/canvas` at 375px, light and dark, plus reduced motion:
    - Open in sheet → it slides up to 88%, the scrim covers the header, the title and file name show, focus moves inside
    - Open two or three files → chips show in tab order with the current one filled; tapping one switches the head and body and resets the scroll
    - Tab and Shift+Tab stay inside the sheet; Esc, a scrim tap and Close each close it, and focus returns to the button that opened it
    - Reduced motion: the sheet and scrim appear and disappear with no slide or fade
    - Resize to 1024px while it is open → the sheet closes and the canvas shows the same artifact; no inert page is left behind
  - Real page `/en`, `/tr`, `/fr` at 375px: nothing opens the sheet yet; no console errors
  - Turkish and French labels (the Close button, long titles) fit at 360px; long titles truncate

**Deviations recorded during implementation**

- `ArtifactSheet` reads `useIsSplit()` itself and computes `open = sheet !== null && !isSplit`, and it also calls `onClose` when the layout turns split. The spec put both in `Workspace`; the dev preview then kept a stale `sheet` and the sheet popped back open on the way down to mobile. Now every place that renders the sheet gets the rule, and `ArtifactSheet` takes no `isOpen` prop
- `closeSheet` returns the same state when the sheet is already closed, like the other no-op rules
- Title and close: Base UI's `Dialog.Title`, `Dialog.Description` (the file name, so it becomes the dialog's description) and `Dialog.Close` are used directly instead of the kit's `DialogTitle`, which cannot truncate. The kit's `DialogRoot`, `DialogPortal` and `DialogBackdrop` are reused. Close uses `buttonClasses('secondary')`: 40px on fine pointers, 44px on coarse ones, as across the app
- Title is `text-xl` (20px); the body reuses `SCROLL_REGION` with a `border-t` under the head
- The sheet keeps the last artifact in local state while it slides out, so the head and body do not empty during the exit animation
- Chips scroll the current one into view (on open and on switch), like the canvas tab strip. The math moved to `revealInStrip` in `src/components/workspace/shared.ts`, used by `Canvas` and `SheetChips`. It runs inside `SheetChips`, because an effect in `ArtifactSheet` fired before the portal content mounted
- `--sheet-height: 88dvh` lives in `@theme static` and is used as `h-(--sheet-height)`
- `useIsSplit` uses `useSyncExternalStore` over `matchMedia('(min-width: 47.5rem)')` (`SPLIT_QUERY`), and its server snapshot is `false`. That is safe because the sheet starts closed
- Added tests beyond the spec: `src/components/workspace/shared.test.ts` (`revealInStrip` scrolls left, scrolls right, or leaves a visible item alone) and `src/hooks/use-is-split.test.ts` (`SPLIT_QUERY` matches `--container-split` in `globals.css`; checked by changing the token once). 165 tests in 11 files
- Dev preview buttons are labelled `sheet <file>`
- Verification ran on a dev server I started on port 3003 (the one on 3000 was no longer running) and a production build on 3002; both were stopped afterwards
- Verified:
  - `/dev/canvas` at 375px: the sheet is 88% of the viewport with 22px corners and the scrim over the page; it is labelled by the title and described by the file name; focus starts on Close
  - chips in tab order with the current one pressed; a chip switches the head and body and resets the scroll; the current chip stays visible on open and after switching at 360px with seven files
  - Tab and Shift+Tab stay inside; Esc, a real scrim click and Close each close it and return focus to the opener
  - reduced motion: popup `transition: none`, scrim `0s`; normal: transform 320ms `cubic-bezier(0.2, 0.8, 0.2, 1)`
  - widening to 1024px closes it (`sheet: null`), nothing stays inert, the canvas selects the same tab, and narrowing again does not reopen it
  - dark at 360px: the long title truncates and nothing scrolls the page sideways
  - real page `/en`, `/tr`, `/fr` at 375px: no dialog, no inert, no console errors or warnings; `/en` at 1280px: canvas unchanged
- Not verified: the Turkish and French Close label and long titles inside the sheet, because nothing opens it on the real page yet and `/dev/canvas` is English-only. "Kapat" and "Fermer" are about as long as "Close", and titles use the same truncation as English

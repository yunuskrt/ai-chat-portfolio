# Phase 10 — UI Kit

## Status

Completed

## Goals

- **Dependency** `@base-ui/react` (current major; one tree-shaken package)
- **Base UI setup** from its quick start:
  - Both root layouts (`src/app/[locale]/layout.tsx`, `src/app/dev/layout.tsx`) wrap their children in an `isolate` element, so popups stack above the page whatever `z-index` the page uses
  - `globals.css` sets `body { position: relative }`, so dialog backdrops cover the whole visual viewport on iOS 26+ Safari
- **Kit parts in `src/components/ui/`**, restyled to the tokens. Each file follows the kit exemption (several components, named exports, `<Name>Props`). The parts hold no copy: every visible or accessible label comes in as a prop, so callers pass translated text
  - `button.tsx`: `Button` and a `buttonClasses()` helper (for `<a>` too, e.g. the CV download link), as drawn in the design's Buttons spec:
    - variants: `primary` (ink fill), `secondary` (line-strong border on pane), `ghost` (no fill, soft on hover), `send` (accent fill, square), `icon` (square ghost)
    - sizes: 40px on fine pointers, 44px on coarse pointers; 34px for the `icon` and `send` variants on fine pointers
    - disabled: soft fill, muted text; labels truncate with an ellipsis, never overflow
  - `tooltip.tsx`: provider and a tooltip (trigger + popup); ink popup with pane text, `text-xs`, short open delay; opens on hover and keyboard focus
  - `popover.tsx`: root, trigger and popup (portal + positioner); card popup, line border, `rounded-lg`, `shadow-2`
  - `menu.tsx`: root, trigger, popup, item and separator; items 38px (44px on coarse pointers), soft highlight; ↑ ↓ Enter Esc from Base UI
  - `dialog.tsx`: root, trigger, backdrop (scrim), popup, title, description and close; focus moves in, Tab stays inside, Esc and a backdrop click close, focus returns to the trigger. Phase 14 builds the bottom sheet on it
  - `toast.tsx` (client): a provider and a toast viewport that renders queued toasts; ink pill with pane text, centred at the bottom, `--duration-toast-hold`; announced to screen readers by Base UI
- **Motion (CSS only, D02)**: popups enter and leave with short opacity and scale transitions on Base UI's `data-starting-style` and `data-ending-style`, using `--duration-fast` / `--duration-base` and `ease-out`; the reduced-motion rule makes them instant
- **Dev route** `src/app/dev/kit/page.tsx` (English, dev only like `/dev/theme`) with a demo of every part, built from client parts in `src/components/dev/`
- **Doc update**: `context/coding-standards.md` § Styling: kit parts in `src/components/ui/` hold no copy; labels come in as props

## Out of Scope

- Using the parts in the product: header tooltips, the `…` menu and the mobile settings popover (Phase 11); the bottom sheet (Phase 14); mounting the toast provider and the "Email copied" toast (Phase 19)
- Collapsible, tabs, combobox and select. The canvas tabs, the slash menu and the steps block are bespoke signature pieces (D01); a part is added to the kit when a phase needs it
- A class-merge library: parts append the caller's `className` to their own classes

## Notes

- Scope: the kit layer only, verified on `/dev/kit`; no product screen changes
- Depends on: D01 (Base UI), Phase 07 (tokens), Phase 09 (dev route setup: proxy, dev layout, `NODE_ENV` guard)
- References: Base UI quick start (portals and iOS setup) and the Tooltip, Popover, Menu, Dialog and Toast pages (Context7 `/websites/base-ui_react`); the design's component specs (`specs/component-specs-light-04.png`: Buttons, Bottom sheet) and screen D09 (toast)
- Correction: the Phase 06 spec described Base UI as "as on the previous site". The previous site used no headless kit (`react-icons` and hand-written UI); D01 still stands as Base UI
- Constraints:
  - `'use client'` only on parts that need it (toast list, dev demos); parts that only compose Base UI components stay without it
  - Tokens only, no raw colours; focusable controls use `transition-[color,background-color]`
  - Every part works by keyboard with the accent focus ring; touch targets 44px on coarse pointers
  - No visible text in kit parts; the dev page may stay English
- No `messages/` keys: the kit holds no copy, and dev routes are English only
- Verification:
  - `npm run lint`, `npm test` and `npm run build` pass; `/dev/kit` is a 404 in the production build
  - `next dev` `/dev/kit` at 1280px and 375px, light and dark, no console errors or warnings:
    - Buttons: every variant and the disabled state; 40/34px on desktop, 44px with a touch pointer; a long label truncates
    - Tooltip: opens on hover and on keyboard focus, closes on Esc and blur
    - Popover: opens on click, Esc and an outside click close it, focus returns to the trigger
    - Menu: ↑ ↓ move, Enter selects, Esc closes, focus returns to the trigger
    - Dialog: focus moves in, Tab stays inside, Esc and a backdrop click close it, focus returns; the scrim covers the page
    - Toast: appears at the bottom centre, leaves after the hold time, is announced
    - Popups appear above the page content and never behind it
    - Reduced motion: popups open and close without transitions

**Deviations recorded during implementation**

- `Button` renders Base UI's own `Button` (button semantics, `data-disabled`); links use `buttonClasses()` on a plain `<a>`, as Base UI's docs advise
- Added `ButtonLabel` (a truncating span): an ellipsis can't apply to bare text inside a flex button, so a label that may be long goes in it
- Button icons get `[&_svg]:shrink-0`: found at verification, truncation was squeezing the icon to a dot
- Popover and menu share popup classes and the offset through `src/components/ui/styles.ts` (coding-standards: shared constants in the folder's `styles.ts`)
- Named timing constants: `TOOLTIP_DELAY_MS` 300; `TOAST_HOLD_MS` 2400 mirrors `--duration-toast-hold`, since Base UI's provider takes a number
- Toast: no close button (it auto-dismisses and can be swiped); a `success` toast shows a check icon; the kit re-exports `useToastManager`
- `dialog.tsx` also exports `DialogPortal` and `DialogBackdrop`, so Phase 14 can compose the sheet without the centred popup. Base UI also ships a `Drawer` (drag to close); Phase 14 should weigh it for the bottom sheet
- Verified on `next dev` `/dev/kit`, 1280px and 375px touch, light and dark, no console errors or warnings:
  - buttons 40/34px on desktop, 44px on touch; disabled is soft and muted; a long French label truncates in a 160px slot with its icon intact
  - tooltip opens on hover and keyboard focus, closes on Esc
  - popover: Esc and outside click close it, focus returns to the trigger; it renders above the page
  - menu: ↑ ↓ move, Enter runs the item, Esc closes, focus returns; items 44px on touch
  - dialog: focus moves in, Tab cycles inside, Esc and a backdrop click close, focus returns; the scrim covers the page and the rest of the page is hidden from assistive tech
  - toast: bottom centre in a polite live region, gone after the hold time
  - reduced motion: popups open with no transition
  - production: `/dev/kit` and `/dev/theme` 404; `/en` `/tr` render with the `isolate` wrapper

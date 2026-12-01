# Phase 08 — Theme Toggle

## Status

Completed

## Goals

- **Theme preference helpers** in `src/lib/theme/preference.ts` (pure TypeScript, no React):
  - `THEME_STORAGE_KEY` (`'theme'`), `THEME_PREFERENCES` (`'system' | 'light' | 'dark'`) and the `ThemePreference` type
  - `parseThemePreference(value)`: a stored string to a preference; anything unknown or missing is `'system'`
  - `THEME_SCRIPT`: the before-paint script source, built from the constants above. It sets `data-theme` on `<html>` only when the stored value is `light` or `dark`, and does nothing otherwise. A refused `localStorage` is caught
  - Unit tests in `src/lib/theme/preference.test.ts`: parsing, and `THEME_SCRIPT` run in a Node `vm` context with a fake `document` and `localStorage` (light, dark, system, missing, garbage, storage that throws)
- **Before-paint script** in `src/app/[locale]/layout.tsx`: `THEME_SCRIPT` inline in `<head>`, so the stored theme is on `<html>` before first paint. `suppressHydrationWarning` on `<html>` only. No React warning about rendering a `<script>` tag in development (use the bundled guide's approach: a server/client `type` switch, or `useServerInsertedHTML`; record the choice)
- **Hook** `src/hooks/use-theme-preference.ts`: returns the current preference and a setter
  - `system`: removes `data-theme` and the stored key, so the CSS from Phase 07 follows the OS live
  - `light` / `dark`: sets `data-theme` and stores the value
  - Reads through `useSyncExternalStore` with `'system'` as the server snapshot, so hydration never mismatches
  - Re-applies the stored attribute in a `useLayoutEffect` after React's development remount clears it (bundled guide § Re-applying attributes)
  - A storage write that throws is caught: the theme still changes for the session
- **`ThemeToggle`** in `src/components/workspace/ThemeToggle.tsx` (client component), as drawn in the design (`specs/component-specs-light-01.png`, `-02.png`):
  - `role="group"` with an accessible name; three icon buttons (System · Light · Dark: `Monitor`, `Sun`, `Moon` from `lucide-react`), each with `aria-pressed` and an `aria-label`; icons `aria-hidden`
  - Segmented look: a `bg-soft` track; the pressed button on `bg-card` with `shadow-1` and ink icon, the others muted and turning ink on hover. 34px buttons for fine pointers, 44px for coarse pointers; the Phase 07 focus ring
  - Keyboard: Tab reaches each button; Enter and Space select
- **Temporary mount**: `src/app/[locale]/page.tsx` renders `ThemeToggle` alone in `<main>`, so it can be used and tested now. Phase 11 moves it into the header and the mobile settings popover
- **UI copy** in `messages/{en,tr,fr}.json`, namespace `workspace.theme`:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `label` | Theme | Tema | Thème |
  | `system` | System | Sistem | Système |
  | `light` | Light | Açık | Clair |
  | `dark` | Dark | Koyu | Sombre |

- **Dependency** `lucide-react` (icons for this and later phases)
- **Doc updates**:
  - `context/project-overview.md` § Tech Stack: a row for icons (`lucide-react`)
  - `context/coding-standards.md` § Security: `dangerouslySetInnerHTML` is also allowed for the static theme script, a constant with no content or user data

## Out of Scope

- The tooltip on each button (Base UI tooltip, Phase 10; added where the toggle is placed in Phase 11)
- The labelled variant with visible text for the mobile popover, and the header itself (Phase 11)
- A cookie for the theme, server-side reading of the preference, and syncing between tabs

## Notes

- Scope: theme preference, before-paint script, hook, toggle component and its temporary mount
- Depends on: Phase 07 (no `data-theme` follows the OS; `data-theme` overrides it; the `dark:` variant matches both)
- Reference: `node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md` (§ Themes, § Re-applying attributes in development). Behaviour from theme.md § States › Theme toggle (C13) and the design's ThemeToggle notes
- Constraint conflict: the inline script needs `dangerouslySetInnerHTML`, which coding-standards § Security limits to JSON-LD. Hard Constraint 13 (no theme flash) wins; the script is a constant built from constants, so no content or user text reaches it
- Constraints:
  - Component template, one component per file, `@/` imports; `'use client'` only on the hook and `ThemeToggle`
  - No visible or accessible text outside `messages/`
  - Tokens only, no raw colours
  - `try/catch` around storage (coding-standards § Error Handling)
  - Nothing persisted except the theme preference
- Verification:
  - `npm run lint`, `npm test` (new preference tests, message key parity) and `npm run build` pass
  - In the browser at 1280px and 375px, with OS light and with OS dark:
    - First visit: no `data-theme`, System pressed, the page follows the OS; changing the OS scheme while System is pressed updates the page live
    - Dark (or Light): the page switches at once, `data-theme` and `localStorage` hold the value; a reload shows no frame of the other theme (body background recorded at `DOMContentLoaded`)
    - System again: the attribute and the stored key are removed
    - `/en` → `/tr` keeps the choice; labels are in Turkish at `/tr` and French at `/fr`
    - Keyboard: Tab to each button, Enter and Space select, focus ring visible
    - Storage that throws (stubbed `setItem`): the theme still changes, no error
  - No hydration or `<script>` warnings in the console, in `next dev` and in the production build

**Deviations recorded during implementation**

- Script mechanism: the guide's server/client `type` switch, in `src/components/workspace/ThemeScript.tsx` as a client component. The switch only works in a client component (in a Server Component `typeof window` is always undefined, so the client would also get a runnable script); `useServerInsertedHTML` was not used
- Toggle buttons use `transition-[color,background-color]`, not `transition-colors`: Tailwind's `transition-colors` includes `outline-color`, so the focus ring faded in from the text colour over 160ms. Later focusable controls should do the same
- `coding-standards.md` § Motion & Accessibility gained the transition rule above at review, so later phases follow it
- The toggle track has a `border-line` border, as drawn in the design; the icon stroke is 1.75 (`ICON_STROKE_WIDTH` in `ThemeToggle.tsx`)
- The hook keeps the current preference in one module-level value read through `useSyncExternalStore`, so a refused storage write still holds for the session
- On a theme change the previously pressed button fades its background for 160ms; this is the hover/press transition, not a theme flash
- The long-running `next dev` (started 17:33) kept serving a pre-Phase 07 `globals.css` compile, even after touching the file, so colour checks ran on the production build. Dev was used for console warnings and the remount check. Restarting `npm run dev` fixes it
- Verified on the production build (`/en`, `/tr`, `/fr`), 1280px and 375px touch:
  - fresh visit follows the OS live; Dark and Light switch at once and persist
  - after a reload, `data-theme` and the right background are already set at `DOMContentLoaded`, both ways
  - System clears attribute and key; the choice survives `/en` → `/tr`
  - labels: Theme · System · Light · Dark / Tema · Sistem · Açık · Koyu / Thème · Système · Clair · Sombre
  - Tab, Enter and Space work; the ring is the accent from the first frame in both themes
  - storage that throws: the theme still changes, no error
  - buttons 34px on desktop, 44px on touch, no horizontal scroll
  - no console errors or warnings in prod or dev; dev re-applies `data-theme` after the remount

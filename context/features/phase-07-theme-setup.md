# Phase 07 — Theme Setup

## Status

Completed

## Goals

- **Palette** in `src/app/globals.css`: every colour role in theme.md § Look (ground, pane, card, soft, line, line strong, ink, muted, accent, accent text, accent soft, on accent, success, success soft, scrim) and the three shadows, with their light and dark values, exposed as Tailwind utilities (`bg-ground`, `text-ink`, `border-line`, `bg-accent`, `text-accent-text`, `shadow-1`…)
  - Each theme's value is written **once**. `design-tokens.css` repeats the dark block (once in the `prefers-color-scheme` query, once under `[data-theme="dark"]`), and that copy is not carried over
  - `color-scheme` follows the theme in effect, so scrollbars and native controls match
- **Theme selection without a toggle yet**: no `data-theme` attribute follows the OS; `data-theme="light"` and `data-theme="dark"` on `<html>` override it in both directions. Phase 08 adds the control and the before-paint script on top of this
- **`dark:` variant** via `@custom-variant`, matching the palette in every case: no attribute with OS dark, `data-theme="dark"`, and `data-theme="light"` with OS dark. The variant in `design-tokens.css` only matches `[data-theme="dark"]`, so with no attribute and OS dark the palette goes dark but `dark:` utilities would not apply
- **Type** in `@theme`: the sizes from theme.md § Type with their line heights (`text-xs` 12 · `text-sm` 13 · `text-ui` 14 · `text-base` 15 · `text-md` 16 · `text-lg` 18 · `text-xl` 20 · `text-2xl` 24 · `text-display` 38 with its tracking), weights 400/500/600, `tracking-tight` and `tracking-tighter`. No `--text-2xs`: the 11px size is dropped and badges use `text-xs` (C10)
- **Shape and layout tokens**: radii `xs`–`2xl` and `sheet`, 4px spacing base, viewport breakpoints `sm` 480 · `md` 760 · `lg` 1024 · `xl` 1280 · `2xl` 1536, and container sizes for the shell's container queries and reading widths: 760 (split starts, reading column), 1024 (header text buttons), 1120 (wide canvas, Phase 34)
- **Motion tokens (CSS only, D02)**: easings `ease-out` and `ease-standard`; durations fast 160 · base 200 · sheet 320 · highlight 1200 · toast hold 2400; animations `step-spin`, `caret`, `shimmer`, `cite` with their keyframes
- **Tailwind defaults reset** for colour, text size, font weight, radius, shadow, breakpoint and animation, so only design tokens exist and a raw `bg-red-500` or `text-3xl` fails to style. Built-in keywords (`transparent`, `current`, `inherit`) stay
- **Global rules** in `globals.css`:
  - reduced motion: animations and transitions off, `scroll-behavior: auto`
  - focus ring: 2px accent outline, 2px offset, on everything focusable (links, buttons, inputs, textareas, selects, `summary`, `[tabindex]`, `role="tab"` and `role="option"`)
  - base: `body` on ground, ink text, sans, `text-base`, antialiased
- **Fonts**: `src/app/fonts.ts` loads **Geist** and **Geist Mono** from `next/font/google` (variable fonts, subsets `latin` and `latin-ext`) as CSS variables. `--font-sans` and `--font-mono` point to those variables, with system fallbacks
- **Root layout** `src/app/[locale]/layout.tsx`: the two font variables on `<html>`. No `data-theme`, script or `suppressHydrationWarning` yet (Phase 08)

## Out of Scope

- The theme control, `localStorage`, the before-paint script and live system follow (Phase 08)
- A page that shows the tokens (Phase 09); any component or visible UI (Phase 10 onward)
- Script timings (step dwell 250–500ms, word interval 28ms, reply cap 1.6s): named constants in `src/lib/chat/timing.ts` (Phases 21 and 25)
- Container query layout itself (Phase 12); only the sizes are defined here

## Notes

- Scope: theme tokens, fonts and their wiring. The page stays an empty `<main />`
- Depends on: Phase 06 (D13 palette and type, D02 CSS only). The Phase 07 handoff is at the end of `context/features/phase-06-design-references.md`
- Source of values: `context/docs/design-tokens.css`, as recorded in theme.md § Look. The file stays a reference in `context/docs/`; it is adapted, not imported. Where it differs from theme.md, theme.md wins (the 12px floor)
- Adaptations to `design-tokens.css`, each needed for a reason:
  - its `--font-sans: "Geist"` names the family literally, but `next/font` serves a hashed family, so the token must use the `next/font` variable
  - its `@import "tailwindcss"` is already at the top of `globals.css`
  - its focus selector misses `textarea`, `select`, `summary` and `[tabindex]`
  - the duplicated dark block and the `dark:` variant gap, as in § Goals
- Implementation is open: raw `--yk-*` variables mapped in `@theme inline` as the tokens file does, or `light-dark()` values with `color-scheme` set per theme (`light-dark()` also works inside shadow colours). Either is fine if each value is written once and the four theme cases agree. Record the choice
- Token names follow the design (`ground`, `pane`, `ink`, `accent-text`…). coding-standards § Theming already uses `bg-pane` and `text-ink`. Container size names are picked while building and recorded here
- Constraints: no `tailwind.config.*` file (coding-standards § Styling); no raw hex outside `globals.css`; no inline styles; Hard Constraint 13 (light and dark are equal)
- No visible text is added, so no `messages/` keys
- Verification:
  - `npm run lint`, `npm test` and `npm run build` pass
  - At `/en`, at 1280px and 375px, read the computed `body` background, text colour and font family in the browser:
    - OS light → `#F6F5F2` / `#1B1A18`
    - OS dark → `#121211` / `#ECEBE6`
    - `data-theme="dark"` with OS light → dark values; `data-theme="light"` with OS dark → light values
  - The built CSS has the `dark:` variant matching the OS-dark-without-attribute case, the design tokens, and no default Tailwind palette (`--color-red-500` absent)
  - Fonts: Geist and Geist Mono load from `/_next/static/media` (no request to Google at runtime), and the `@font-face` rules cover latin-ext (Turkish ğ ş ı İ, French é è à ç)
  - Reduced motion: the built CSS has the reduced-motion rule; the visual check is in Phase 09
  - Check `/tr` too; nothing differs by locale

**Deviations recorded during implementation**

- Implementation choice: raw `--yk-*` variables in `@layer base`, mapped in `@theme inline`; the dark values sit in one `@variant dark { … }` block, so the palette and `dark:` utilities expand from the same `@custom-variant`. `light-dark()` was not used: browsers without it (Safari before 17.5) would get no colour at all
- The built CSS repeats the dark values (one copy per variant branch); the source writes each value once
- Container sizes: `split` and `reading` 760px, `header` 1024px, `wide` 1120px (`@split:`, `max-w-reading`, `@header:`, `max-w-wide`)
- Reset also covers `inset-shadow`, `drop-shadow` and `text-shadow`: the design has no tokens for them
- Focus ring targets `[tabindex]:not([tabindex="-1"])`, so programmatic focus targets (e.g. citation anchors) show no ring. The tokens file's `border-radius: inherit` on focus is dropped: it gave the focused element its parent's radius
- Durations live in `@theme static`: Tailwind has no duration namespace, so they are plain variables, used as `duration-(--duration-fast)`
- Added `@source not` for `context/` and `.claude/`: Tailwind scanned the mockup HTML and docs and generated about 18 KB of stray utilities (CSS 28.5 KB → 10 KB)
- Verified: all four theme cases at 1280px (`/en`) and 375px (`/tr`); Geist and Geist Mono load latin and latin-ext faces from `/_next/static/media`, Turkish and French glyphs covered; no horizontal scroll at 375px
- Verified at review by compiling sample classes against `globals.css`: `bg-red-500` and `text-3xl` produce nothing; `dark:bg-card` gets both variant branches; `md:` and `@split:` start at 760px; `shadow-1` and `bg-ink/50` resolve to the theme variables at runtime; `animate-cite` emits `--ease-out` and its keyframes. Shadow colour modifiers (`shadow-accent`) can't recolour the design shadows; the design has none

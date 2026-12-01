# Phase 09 — Theme Preview Route

## Status

Completed

## Goals

- **Proxy matcher** in `src/proxy.ts`: `/dev` and everything under it bypasses the locale proxy, so `/dev/theme` is not redirected to `/en/dev/theme`. Other paths that merely start with "dev" (e.g. `/developer`) are still handled by the proxy
- **Request config** in `src/i18n/request.ts`: a route with no `locale` root param (the dev routes) uses English, instead of `notFound()`. A locale param that isn't supported (`/de`) still 404s. next-intl's server provider always reads the request config, so without this the dev route would 404
- **Dev root layout** `src/app/dev/layout.tsx`: a second root layout with `<html lang="en">`, the Geist font variables, `globals.css`, `ThemeScript` in `<head>`, `suppressHydrationWarning` on `<html>`, and `NextIntlClientProvider` (English) so `ThemeToggle` works there
- **Dev only**: `/dev/theme` renders under `next dev` and returns 404 in a production build (`notFound()` when `NODE_ENV` is `production`)
- **Page** `src/app/dev/theme/page.tsx`, English only, built from parts in `src/components/dev/`:
  - **Header**: page title and `ThemeToggle`, so both themes are checked on the same page by switching
  - **Palette**: a swatch for each of the 15 colour tokens (`bg-ground` … `bg-scrim`) with its token name; text samples (ink, muted, accent text) on ground, pane, card and soft, for a contrast check
  - **Type**: every size from `text-xs` to `text-display` with its name and pixel size, in Geist; weights 400, 500 and 600; a Geist Mono sample (an agent step like `read(projects.json)` and a file name); the Turkish and French test strings from the handoff ("Ouvert aux postes en ingénierie IA", "Télécharger le CV", "ğ ş ı İ ç ö ü")
  - **Shape**: radii `xs` to `sheet` as boxes; shadows 1 to 3 on cards; a spacing ruler for the steps in use (1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 10, 12, 16)
  - **States**: focusable controls to tab through (focus ring); a primary ink button, a secondary bordered button, the accent send button and a disabled button; a status pill with the online dot; the motion tokens running: step spinner (`animate-step-spin`), streaming caret (`animate-caret`), skeleton shimmer (`animate-shimmer`) and the citation ring (`animate-cite`, runs once on load)

## Out of Scope

- Showing light and dark side by side: the palette variables live on `:root`, so one theme shows at a time and the toggle switches it. Scoping them to any element is a Phase 07 change, not needed yet
- Reading computed colour values into the swatches
- Kit parts (Phase 10) and real workspace components (Phase 11 onward)

## Notes

- Scope: a developer-only page to check the Phase 07 tokens and the Phase 08 toggle, plus the routing and i18n changes that let a route live outside `[locale]`
- Depends on: Phase 07 (tokens), Phase 08 (`ThemeScript`, `ThemeToggle`), Phase 05 (proxy, request config)
- References: multiple root layouts and `next/root-params` (a param missing from a root layout is `undefined`) in `node_modules/next/dist/docs/01-app/`; handoff § Languages for the test strings
- Constraints:
  - `src/app/dev/` and `src/components/dev/` may stay English only and may keep several components per file, with named exports and `<Name>Props` (coding-standards § Component and Page Structure)
  - Server components by default; only `ThemeToggle` is a client component on the page
  - Tokens only, no raw colours; focusable controls use `transition-[color,background-color]` (coding-standards § Motion & Accessibility)
  - The public routes behave exactly as before: `/` redirects, `/en` `/tr` `/fr` render, `/de` 404s
- No `messages/` keys: dev routes are English only, and `ThemeToggle` reuses `workspace.theme`
- Verification:
  - `npm run lint`, `npm test` and `npm run build` pass
  - `next dev`: `/dev/theme` renders without a redirect, at 1280px and 375px (no horizontal scroll), in light and dark, both from the OS setting and from the toggle; no console errors or warnings
  - Reduced motion: spinner, caret, shimmer and citation ring are still
  - Keyboard: Tab reaches every control on the page, with the accent focus ring
  - Production build: `/dev/theme` is a 404; `/` still redirects, `/en` `/tr` `/fr` render, `/de` 404s, `/developer` is redirected by the proxy

**Deviations recorded during implementation**

- Proxy matcher: `'/((?!api|_next|_vercel|dev(?:/|$)|.*\\..*).*)'`; the `(?:/|$)` keeps `/developer` and `/devices/…` under the proxy
- Request config falls back to `routing.defaultLocale` when `rootParams.locale()` is `undefined`; an unsupported locale still reaches `notFound()`
- The status pill on the preview reads "Online" rather than the real status, so no portfolio fact is typed into a component
- The shimmer gradient is written as arbitrary classes on `--yk-line` and `--yk-card`; Phase 13 (skeleton) should lift it into one shared class
- Dev check ran on the existing `next dev`: the new root layout got a fresh CSS compile, so `/dev/theme` showed the real tokens (the `[locale]` routes on that process may still be stale until it is restarted)
- Added `src/i18n/request.test.ts` at `/feature test` (mocks `next/root-params`, `notFound` and `getRequestConfig`): the root param picks the locale, no param falls back to English, an explicit locale wins, an unsupported one 404s. It runs in the `prebuild` gate with the other `src/i18n` tests
- Verified:
  - production: `/dev/theme` and `/dev` 404; `/` → `/en`; `/en` `/tr` `/fr` 200; `/de` → `/en/de` → 404 as before; `/developer` and `/devices/x` redirected by the proxy
  - `next dev` `/dev/theme`: no redirect, `lang="en"`; light and dark from the toggle and the OS; no console errors or warnings
  - all four animations run and stop under reduced motion; Tab reaches every control with the accent ring
  - no horizontal scroll at 375px

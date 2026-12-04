# Phase 30a — System Pages (404 and Errors)

## Status

Completed

## Goals

- **Catch-all route** `src/app/[locale]/[...rest]/page.tsx`: calls `notFound()`, so every unmatched URL under a locale (`/en/nope`, `/tr/a/b`) renders the localized not-found page inside the locale layout. That page carries `<html lang>`, the theme script, fonts and messages. Unknown prefixes already redirect (`/xx` → `/en/xx`) and land here. Follow the bundled Next.js docs and next-intl's pattern; check how a catch-all segment behaves with `cacheComponents` and `generateStaticParams`
- **Shared layout** `src/components/system/SystemPage.tsx`: plain markup with no `'use client'`, so both server and client pages can use it. Props: `title`, `text`, `children` (the actions). Left-aligned in the 760px reading column on the ground colour. A card with radius 16, 1px line border and `shadow-1`. Title 24px, text 15px muted, actions in a wrapping row
- **Not-found page** `src/app/[locale]/not-found.tsx` (Server Component): loads the profile through `src/lib/content/`, then shows:
  - Name and role above the card, CV link in the card (CV stays one tap away)
  - `system.notFound.title` and `system.notFound.text`
  - Back link `system.notFound.back` to `/{locale}` through next-intl's `Link`, so the prefix is kept
  - CV download (`workspace.header.downloadCv`, href from `profile.cv`)
  - Localized document title (`system.notFound.title` · name) through whatever the bundled docs allow for not-found (a `metadata` export or React `<title>`). Next adds `noindex` itself
- **Error boundary** `src/app/[locale]/error.tsx` (client, required by Next): catches errors in the page below the locale layout. Uses `useTranslations` (the layout's provider is above it):
  - `system.error.title`, `system.error.text`
  - Try again button `system.error.retry`, which calls the `retry` prop (Next 16's name; see the bundled `error.md`)
  - Home link `system.error.home` to `/{locale}`
  - Never shows `error.message`, `digest` or a stack, and logs nothing to the console
- **Global error** `src/app/global-error.tsx` (client, own document): replaces the root layout when the layout itself throws
  - Renders `<html lang>` and `<body>`; imports `@/app/globals.css` and the Geist fonts from `@/app/fonts`
  - Locale comes from the URL's first segment through a pure helper (below), falling back to `en`. Texts are the same `system.error.*` keys, read from the three message files, since no next-intl provider exists there
  - Theme follows the OS through the CSS variant; a stored explicit choice is applied on mount with `parseThemePreference` from `src/lib/theme/preference.ts`
  - Try again calls `retry`; Home is a plain `<a href="/{locale}">`. Title through React `<title>`
- **Locale helper** `localeFromPath(pathname)` in `src/i18n/locales.ts`: returns the first segment when it is a supported locale, else the default. Unit tested in `src/i18n/locales.test.ts` (each locale, a deeper path, an unknown prefix, `/` and an empty string)

## Content and copy

New `system` namespace in `messages/{en,tr,fr}.json`, the same keys in all three. TR and FR are drafted here for review:

| Key | EN | TR | FR |
| --- | --- | --- | --- |
| `system.notFound.title` | Page not found | Sayfa bulunamadı | Page introuvable |
| `system.notFound.text` | This address isn't part of the portfolio. | Bu adres portfolyonun bir parçası değil. | Cette adresse ne fait pas partie du portfolio. |
| `system.notFound.back` | Back to the portfolio | Portfolyoya dön | Retour au portfolio |
| `system.error.title` | Something went wrong | Bir şeyler ters gitti | Un problème est survenu |
| `system.error.text` | The page couldn't load. Try again, or start over from the portfolio home. | Sayfa yüklenemedi. Tekrar dene ya da portfolyonun ana sayfasından yeniden başla. | La page n'a pas pu se charger. Réessayez, ou recommencez depuis l'accueil du portfolio. |
| `system.error.retry` | Try again | Tekrar dene | Réessayer |
| `system.error.home` | Portfolio home | Portfolyo ana sayfası | Accueil du portfolio |

## Out of Scope

- Empty sections and the no-JS reading path (Phase 30b)
- `catchError` per component: content is validated at build, so a per-artifact fallback isn't needed
- Error reporting to a service (no backend, Hard Constraint 1)
- `global-not-found.js` (experimental): the catch-all plus `[locale]/not-found.tsx` covers unmatched URLs and keeps the locale layout

## Notes

- Scope: what a visitor sees for a missing page and for a crash, in all three languages and both themes. Today `/en/nope` returns Next's default English 404 with no `lang`, theme or fonts
- Depends on: none (Phases 05, 07 and 28 are in place)
- Constraints:
  - Hard Constraint 5: CV one tap away on the 404 page
  - Hard Constraint 11: every visible text in EN, TR, FR. global-error included: it must never fall back to Next's English default
  - Hard Constraint 12: links keep the locale prefix
  - Hard Constraint 13: light and dark, and the stored theme is applied
  - coding-standards § Error Handling: no stack traces or internal details
  - coding-standards § Code Quality: no `console.log` in `src/`
  - Template: arrow const, `Props` type, `React` first import
- **Deviations recorded during implementation**
  - 404 server HTML, accepted by the developer: `/en/nope` returns 404 with `noindex` from the server, but the body arrives as Next's error shell (`<html id="__next_error__">`); the card, `lang` and the localized title are drawn when JavaScript runs. Next 16.4.6 with `cacheComponents` doesn't server-render the `[locale]/not-found` boundary when the root layout sits in `[locale]`. Three fixes failed: a bare not-found page, awaiting `params` in the catch-all, and that plus `instant = false`. A pass-through `src/app/layout.tsx` would make `locale` stop being a root param (`next/root-params` covers segments before the root layout), so every `getLocale()` would need another source: deferred as a separate refactor. Recheck after a Next update; with JavaScript off the 404 is blank until then
  - The catch-all exports `instant = false`: it always 404s, so Next's dev check for an instant shell can't validate it and showed a dev-overlay issue
  - Not-found title uses `generateMetadata` and reads `title — name` (em dash, like the site title) instead of `title · name`
  - `SystemPage` takes an optional `identity` node for the name and role above the card (used by the 404 page only)
  - `global-error.tsx` applies the stored theme through the existing `useAppliedTheme` hook instead of calling `parseThemePreference` itself: the same logic, and no `setState` in an effect
  - Added in `/feature test`: `messages.test.ts` checks that each `system.error` text reads the same raw and through ICU, since `global-error.tsx` shows the JSON strings without next-intl. `localeFromPath` also gets a trailing-slash case
- Verification:
  - `npm test`: `localeFromPath` cases and message-key parity; `npm run lint`; `npm run build`
  - `curl -I`: `/en/nope`, `/tr/a/b` and `/fr/x` return 404, with `<html lang>` matching the prefix and the localized title
  - Browser at 375px and 1280px, light and dark (system and an explicit choice), EN and TR: 404 card, back link returns to the same locale, CV downloads
  - Error boundary: in a local run only (never committed), throw in `Workspace` and see the localized card; Try again re-renders, Home goes to `/{locale}`. Then throw in `[locale]/layout.tsx` and see global-error in the URL's language and the stored theme
  - Keyboard: Tab reaches the back or retry action and the CV link, with the focus ring visible

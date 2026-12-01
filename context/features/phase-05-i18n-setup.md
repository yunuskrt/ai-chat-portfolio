# Phase 05 — i18n Setup

## Status

Completed

## Goals

- **next-intl**: add `next-intl` (v4, peer-compatible with Next 16) as a dependency. Wrap `next.config.ts` with `createNextIntlPlugin()` from `next-intl/plugin`; the existing `cacheComponents`, `partialPrefetching` and Turbopack CSS rule stay as they are
- **`@messages/*` alias** (settled with the developer): `tsconfig.json` `paths` gets `"@messages/*": ["./messages/*"]`, so code in `src/` imports `messages/` without relative paths. Vitest resolves it through `resolve.tsconfigPaths`
- **`messages/{en,tr,fr}.json`**, same keys in all three, namespaced by feature. Seeded with the one key already planned: `common.present` (`Present` · `Günümüz` · `Aujourd'hui`), the label for ongoing roles that Phase 04 left to the UI
- **`src/i18n/routing.ts`**: `defineRouting` with `locales: LOCALES`, `defaultLocale: DEFAULT_LOCALE` (both from `src/i18n/locales.ts`), `localePrefix: 'always'`, browser detection on (the default), and `localeCookie: { maxAge: 60 * 60 * 24 * 365 }`
- **`src/i18n/request.ts`**:
  - `getRequestConfig` reads the locale from `next/root-params` and checks it with `hasLocale`. An unknown locale calls `notFound()`
  - Returns that locale's messages from a static `{ en, tr, fr }` map of the three JSON imports
- **`src/i18n/navigation.ts`**: `createNavigation(routing)` exporting `Link`, `redirect`, `usePathname`, `useRouter` and `getPathname`. Every link between pages uses these from Phase 11 on (coding-standards § Internationalization)
- **`src/proxy.ts`** (Next 16's name for middleware, per `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md`):
  - `export default createMiddleware(routing)`
  - Its `matcher` skips `/api`, `/_next`, `/_vercel` and any path with a dot, so `public/` files such as `/cv.pdf` and `/profile-photo.jpeg` are never redirected
- **Routes moved under `[locale]`**:
  - `src/app/[locale]/layout.tsx` becomes the root layout:
    - `generateStaticParams` returns the three locales
    - The locale comes from `getLocale()`; the layout never awaits `params` or reads cookies, so it stays in the static shell with `cacheComponents`
    - Renders `<html lang={locale}>` with `<body>` and `<NextIntlClientProvider>`, and imports `@/app/globals.css`
    - Follows the component template, with `type Props = LayoutProps<'/[locale]'>`
  - `src/app/[locale]/page.tsx`: the empty `<main />` page, moved as is
  - `src/app/layout.tsx` and `src/app/page.tsx` are deleted (the spec covers this deletion)
- **Typed messages**: `src/types/next-intl.d.ts` augments next-intl's `AppConfig` with `Locale` from `src/i18n/locales.ts` and `Messages` typed from `@messages/en.json`, so a wrong key fails the type check
- **`src/i18n/messages.test.ts`**:
  - All three message files have exactly the same key paths (deep), reported as a list of missing or extra paths per locale
  - Every value is a non-empty string
  - `routing.locales` equals `LOCALES` and `routing.defaultLocale` equals `DEFAULT_LOCALE`
- **Build gate extended**: `prebuild` becomes `vitest run src/lib/content src/i18n`, so a missing UI translation fails `npm run build` like missing content does (Hard Constraint 11)

## Behaviour

| Request | Result |
| --- | --- |
| `/`, `Accept-Language: tr-TR,tr` | redirect to `/tr` |
| `/`, `Accept-Language: fr-FR` | redirect to `/fr` |
| `/`, `Accept-Language: de-DE` or none | redirect to `/en` |
| `/` with cookie `NEXT_LOCALE=fr`, `Accept-Language: en` | redirect to `/fr` (cookie wins) |
| `/fr` visited with `Accept-Language: en` | page renders; `NEXT_LOCALE=fr` set with a one-year `Max-Age` |
| `/tr` | `<html lang="tr">` |
| `/de` | treated as a path under the default locale → 404 (Next's default page until Phase 30) |
| `/cv.pdf`, `/profile-photo.jpeg` | served as files, no redirect |

## Out of Scope

- The language switcher UI and the "restart the workspace" behaviour (Phases 11 and 27)
- Per-locale metadata, `hreflang`, sitemap (Phase 28)
- A localized 404 and error pages (Phase 30)
- Dev routes in `src/app/dev/`. Phase 09 adds its own layout and excludes `/dev` from the proxy matcher
- Any visible UI copy beyond the seeded `common.present`

## Notes

- Scope: routing, request config, the proxy, message files and their integrity test. The page stays empty, so the UI check is about URLs, `lang` and the cookie
- Depends on: Phase 04 (`LOCALES` and `DEFAULT_LOCALE` in `src/i18n/locales.ts`; the `prebuild` gate)
- Settled with the developer when this spec was written: `messages/` stays at the repo root and is imported through the `@messages/*` alias
- Findings from the bundled Next 16 docs and the next-intl docs:
  - `middleware.ts` is deprecated and renamed `proxy.ts`
  - `dynamicParams` isn't available with `cacheComponents`, so unknown locales are rejected with `hasLocale` + `notFound()` instead
  - `next/root-params` is stable (no flag) and lets `request.ts` read the locale without `setRequestLocale` in every page
  - **next-intl v4's cookie defaults** to a session cookie, set only when the chosen locale differs from `Accept-Language`. D03 requires the choice to be remembered across visits, hence the explicit one-year `maxAge`
- **Fallback for routes outside `[locale]`:** if the build demands one (there is no `src/app/layout.tsx` any more), add the smallest fallback the bundled docs require and record it as a deviation
- Constraints:
  - Every route is locale-prefixed; `/` only redirects (Hard Constraint 12)
  - Every visible text in EN, TR and FR (Hard Constraint 11)
  - Component template for layout and page; `@/` and `@messages/` imports only; no comments that narrate code
- Verification:
  - `npm test` (message integrity plus the existing 99), `npm run lint`, `npm run format:check`
  - `npm run build`: the build output lists `/en`, `/tr` and `/fr` as prerendered
  - `npm run dev`, then check every row of the Behaviour table, with `curl -I` for redirects and cookies, and the browser for `lang`
  - Light and dark: the empty page shows no errors in either
  - Once, temporarily delete `common.present` from `fr.json`: `npm run build` must fail and name the missing path, then revert

**Deviations recorded during implementation**

- `request.ts` uses the locale next-intl passes when a caller requests one explicitly (e.g. `getTranslations({ locale })`) and falls back to `next/root-params` otherwise. Both paths go through `hasLocale` + `notFound()`, the pattern from the next-intl docs
- No fallback outside `[locale]` was needed: `next build` generates its own `/_not-found`, and the build lists `/en`, `/tr`, `/fr` as static with `/[locale]` as partial prerender
- The routing test also checks the one-year cookie `maxAge`, so the D03 "remembered" rule can't silently revert to next-intl's session-cookie default

# Phase 04 — Content Loader

## Status

Completed

## Goals

- **`src/lib/content/localize.ts`** (pure, no content import):
  - `localize(field: Localized, locale: Locale): string`: the one place that picks a language from a localized field (coding-standards § Internationalization). Components never index `field.tr`
  - `isLocalized(value): value is Localized`: true for an object whose keys are exactly the locales and whose values are all strings
  - `Resolved<T>`: type that maps every `Localized` inside `T` to `string`, through arrays and nested objects
  - `resolveLocalized(value, locale)`: deep-resolves every localized field in a value to the locale's string, returning `Resolved<T>`
- **`src/lib/content/load.ts`** (the only module that imports `src/content/`):
  - `parseContent(schema, data, file)`: returns the parsed data, or throws an `Error` naming the file plus the `z.prettifyError` issues (e.g. `Invalid content in src/content/portfolio.json ✖ … → at projects[0].summary.tr`)
  - Parses `portfolio.json` with `portfolioSchema` once, when the module loads. Invalid content throws at import, so a page that uses the content fails at build, never at request (Hard Constraint 8)
  - `getPortfolio(locale): ResolvedPortfolio` returns the content with every localized field as a plain string for that locale, cached per locale
  - **`profile.cv` is resolved separately:** `cv[locale]`, falling back to `cv.en`. This works for both answers to D14. With all three languages present, a `cv` object looks exactly like a localized text, so it must never go through the generic resolver
  - `ResolvedPortfolio` is exported: `Resolved<Portfolio>` with `profile.cv` as `string`
- **`src/lib/content/derived.ts`** (pure, works on resolved or raw content):
  - `getFigures(portfolio)`: `{ projects, skillAreas, certificates }` counts, the Summary's derived figures (project-overview § F). Never typed in
  - `sortProjects(projects)`: featured first, file order kept inside each group, so "AI first" is controlled by order in the file. Doesn't mutate its input
  - `formatMonth(month, locale)`: an ISO month as a short localized label via `Intl.DateTimeFormat` (`Dec 2024`, `Ara 2024`, `déc. 2024`), in UTC so time zones can't shift the month
  - `formatMonthRange(start, end, locale)`: a closed range via `Intl.DateTimeFormat#formatRange` (`Sep 2023 – May 2024`); a same-month range collapses to one month. Ongoing roles (`end: null`) are left to the UI, which pairs `formatMonth(start)` with a translated "Present" from `messages/` (Phase 05)
- **Build gate**: `package.json` gets `"prebuild": "vitest run src/lib/content"`, so `npm run build` fails on invalid or untranslated content even before any page imports the loader
- **Tests**, colocated:
  - `localize.test.ts`:
    - `localize` in each locale
    - `isLocalized` true and false cases, including `{ en, tr?, fr? }` with a missing key and keyword-style `{ en: [], tr: [], fr: [] }`
    - `resolveLocalized` on nested arrays and objects, leaving non-localized values untouched
  - `load.test.ts`:
    - `parseContent` throws with the file name and the issue path
    - `getPortfolio` for each locale returns strings: the TR headline equals the file's `tr`, and no localized object is left anywhere in the result
    - `cv` resolves to its own path per locale and falls back to `en`
  - `derived.test.ts`:
    - figure counts
    - `sortProjects` order and no mutation
    - `formatMonth` in EN, TR and FR (including December and January)
    - `formatMonthRange` across years and within one month
  - `portfolio.test.ts`: reuses `isLocalized` from `localize.ts` instead of its own copy

## Out of Scope

- Pages or components using the loader (Phase 05 onwards; the Summary uses `getFigures` in Phase 15)
- **`chat.json` loading and its cross-checks** (every citation `anchor` and `artifact` exists, no intent points to an empty section). They move to the phase that creates `chat.json` (Phase 22), since there is no chat content to check yet. Phase 02 had pencilled them in here
- The "Present" label and any other UI copy (Phase 05, `messages/`)
- Content changes. `portfolio.json` stays as Phase 03 left it

## Notes

- Scope: pure TypeScript in `src/lib/content/` plus one `package.json` script. No UI, no visible text
- Depends on: Phase 03 (`portfolio.json` validates). Uses `Locale` from `src/i18n/locales.ts` and the schemas and types from Phase 02
- **Why a `prebuild` gate:** the phase requires missing translations to fail the build. Nothing imports the content until Phase 11, so without the gate an invalid file would pass `next build`. The gate stays afterwards; it's cheap and also covers `chat.json` once it exists. A plain `next build` skips it, but `npm run build` (local and on the host) runs it
- **Why `cv` is special:** `profile.cv` is `{ en, tr?, fr? }`. Structural detection alone can't tell a three-language `cv` from a localized text, so `getPortfolio` resolves `cv` first and passes the rest to `resolveLocalized`
- `server-only` is not added: it throws under Vitest's Node environment. Server-side use is kept by convention: only Server Components call `getPortfolio`, and client components get resolved strings through props (coding-standards § Next.js)
- Constraints:
  - Only `src/lib/content/` imports `src/content/` (coding-standards § Boundaries)
  - Dates go through `Intl` with the locale, never concatenated month names
  - No `any`; `Resolved<T>` keeps full typing for consumers
  - No comments that narrate code
- Verification:
  - `npm test` (new tests plus the existing 53)
  - `npm run lint`, `npm run format:check`
  - `npm run build`, which now runs the content gate first
  - Once, temporarily blank a `fr` value in `portfolio.json`: `npm run build` must fail with the field's path, then revert

**Deviations recorded during implementation**

- `resolvePortfolio(portfolio, locale)` is exported from `load.ts` besides `getPortfolio`: the real file has only an English CV, so the per-locale and three-language `cv` cases are tested by passing sample content through it

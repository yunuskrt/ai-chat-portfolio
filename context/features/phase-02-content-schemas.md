# Phase 02 — Content Schemas

## Status

Completed

## Goals

- **Zod**: add `zod` as a dependency (latest major; use the API of the installed version, checked against its bundled types)
- **`src/i18n/locales.ts`**: `LOCALES = ['en', 'tr', 'fr'] as const`, `DEFAULT_LOCALE = 'en'` and `type Locale`. The single declaration of the locale list; `src/i18n/routing.ts` imports it in Phase 05
- **`src/lib/content/schemas.ts`**: one Zod schema per content shape from `context/project-overview.md` § Data Models, and its type via `z.infer`, exported beside it (`export type Project = z.infer<typeof projectSchema>`)
  - **Shared building blocks**:
    - `text`: trimmed, non-empty string
    - `localized` (`L`): strict `{ en, tr, fr }`, each a `text`. A missing or empty language fails
    - `isoMonth`: `YYYY-MM` with month `01`–`12`
    - `slug`: kebab-case id (`^[a-z0-9]+(-[a-z0-9]+)*$`)
    - `externalUrl`: absolute `http(s)` URL
    - `publicPath`: a path under `public/` starting with `/` (photo, CV)
  - **Portfolio shapes** (all objects strict: unknown keys fail):
    - `profileSchema`: `name`, `fullName`, `headline: L`, `location: L`, `status: L`, `pitch: L`, `bio: L`, `photo: publicPath`, `cv: { en: publicPath, tr?: publicPath, fr?: publicPath }` (fits either answer to D14), `spokenLanguages: { name: L, level: L }[]`, `interests: L[]`
    - `skillGroupSchema`: `area: L`, `primary?: boolean`, `items: text[]` (min 1; tech names stay as-is)
    - `experienceSchema`: `company`, `url`, `role: L`, `type: L`, `start: isoMonth`, `end: isoMonth | null` (`null` = current), `location: L`, `summary: L`, `highlights: L[]`, `tags: text[]`
    - `projectSchema`: `id: slug`, `category: L`, `featured?: boolean`, `title`, `start`, `end`, `summary: L`, `overview?: L`, `caseStudy?: { problem: L, approach: L, result: L }`, `stack: text[]`, `links: { label: L, url }[]`
    - `educationSchema`: `school: L`, `degree: L`, `location: L`, `start`, `end`, `url`
    - `certificateSchema`: `name`, `issuer`, `date: isoMonth`, `verifyUrl` (official names; not localized)
    - `postSchema`: `title: L`, `date: isoMonth`, `url`, `excerpt: L`, `lang?: Locale`
    - `contactSchema`: `email` (email format), `phone?`, `location: L`, `links: { label, url }[]` (labels are brand names, not localized)
    - `portfolioSchema`: `{ profile, skills, experience, projects, education, certificates, posts, contact }`
  - **Rules across fields**:
    - Any `end` is not before its `start`
    - Project `id`s are unique
    - At most one skill group has `primary: true`
    - `skills`, `experience`, `projects` and `education` need at least one entry. `certificates` and `posts` may be empty (empty-section rules, D09)
  - **Chat shapes**:
    - `ARTIFACT_IDS` constant (`summary`, `projects`, `experience`, `credentials`, `writing`, `contact`, `everything`), `artifactIdSchema` and `type ArtifactId`
    - `intentSchema`: `id: slug`, `artifact`, `chipLabel?: L`, `chipOrder?` (integer ≥ 0, only together with `chipLabel`), `slash?` (`^/[a-z]+$`), `keywords: { en, tr, fr }` (each a non-empty list of `text`), `steps: { tool: text, arg: text }[]` (min 1), `reply: L`, `citations: { artifact, anchor: slug }[]`
    - `chatSchema`: `{ intro: L, fallback: L, intents: Intent[] }` (min 1 intent). Intent `id`s, `slash` values and `chipOrder` values are each unique
- **`src/lib/content/schemas.test.ts`**: the schemas are tested against small inline fixtures with neutral placeholder values, not the real content:
  - A minimal valid portfolio and a minimal valid chat file pass
  - Each rule fails on its own:
    - a missing `tr` or an empty `fr`
    - an unknown key
    - a bad month (`2024-13`, `2024-1`)
    - `end` before `start`
    - a duplicate or non-kebab project `id`
    - two primary skill groups
    - an empty `projects` list
    - a bad URL or `publicPath`
    - an unknown `artifact`
    - an intent missing `fr` keywords
    - a bad `slash`
    - a duplicate intent `id` or `slash`
    - `chipOrder` without `chipLabel`
  - `localized` keys equal `LOCALES`, so adding a locale later can't silently skip the schema

## Out of Scope

- Converting `src/content/portfolio.json` to localized fields, and removing its leftover keys (Phase 03). The real file does **not** pass `portfolioSchema` until then, and this phase doesn't try to make it pass
- The loader, `localize(field, locale)`, date formatting and derived figures (Phase 04)
- Checks that need real content: citation anchors existing in the content, artifacts with empty sections (Phase 04, with the loader)
- Creating `src/content/chat.json` (chat phases)
- Message-file key checks (Phase 05)

## Notes

- Scope: pure TypeScript in `src/lib/content/` and `src/i18n/locales.ts`. No UI and no visible text, so no `messages/` keys
- Depends on: Phase 01 (Vitest, `@/` alias)
- Settled with the developer when this spec was written: schemas **reject unknown keys**. Phase 03 must therefore drop `_meta`, `profile.oldHeadline`, `projects[].cvTitle` and `contact.oldSiteHadContactForm` from `portfolio.json`
- For Phase 03: the `TODO` placeholders in `portfolio.json` (AI project without `start`, `end` or `summary`; certificate and post entries with empty strings) don't fit these schemas. Removing them or filling them in is Phase 03's call, with the developer, never by inventing content
- `/cv` is not an intent: it downloads the CV with no reply or artifact, so the composer handles it (Phase 26). The other slash commands map to intents through `slash`
- `ArtifactId` and message kinds stay string-literal unions (coding-standards § TypeScript); no type is hand-written beside a schema
- Constraints:
  - Only `src/lib/content/` will read `src/content/`. This phase doesn't read it at all
  - Every localized field requires all three languages (Hard Constraint 11)
  - No comments that narrate the schemas
- Verification: `npm test` (new schema tests pass), `npm run lint`, `npm run build`, `npm run format:check`

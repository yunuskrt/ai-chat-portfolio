# Phase 03 — Content Localization

## Status

Completed

## Goals

- **Leftover keys removed** from `src/content/portfolio.json`: `_meta`, `profile.oldHeadline`, `projects[].cvTitle`, `contact.oldSiteHadContactForm`
- **Human-readable fields converted to `{ en, tr, fr }`**, matching `portfolioSchema` in `src/lib/content/schemas.ts`. Facts stay single values: names, company names, URLs, dates, ids, tech names, contact link labels, project titles
  - `profile`: `headline`, `location`, `status`, `pitch`, `bio`, `spokenLanguages[].name` and `.level`, `interests[]`
  - `profile.cv`: `"/cv.pdf"` becomes `{ "en": "/cv.pdf" }` (fits either answer to D14)
  - `skills[]`: `area`
  - `experience[]`: `role`, `type`, `location`, `summary`, `highlights[]`
  - `projects[]`: `category`, `summary`, `overview`, `links[].label`
  - `education[]`: `school`, `degree`, `location`
  - `contact`: `location`
- **Turkish and French**:
  - **Source:** the old site's `utils/constants.ts` and `messages/{tr,fr}.json` (repo `yunuskrt/yunuskerestecioglu.com`), wherever its wording matches the current English meaning
  - **When they differ:** the English in `portfolio.json` is the source of truth for facts. Where it was rewritten or has no old counterpart, TR and FR are fresh drafts. The old site's facts (dates, roles) never override the English
  - **Never copy English into `tr` or `fr`.** Only proper nouns, brand names and tech names stay identical (`GitHub`, `LEGO`, `Erasmus+`)
- **Profile texts drafted from existing facts** (settled with the developer). All four are drafts, replaced in Phase 31:
  - `headline`: from the old site intro (Software Engineer and Full-stack Developer based in Istanbul). The old site has TR and FR for it
  - `pitch`: one or two sentences built only from facts already in the file (roles, stack, projects)
  - `bio`: a short paragraph built only from experience and education facts in the file. No new claims
  - `status`: neutral location wording ("Based in Istanbul"), with **no availability claim**
- **Placeholders resolved**:
  - The `ai-todo` project entry is removed
  - The placeholder certificate and post entries are removed, so `certificates` and `posts` are `[]` (allowed by the schema; D09 decides how an empty writing section shows)
  - The `AI engineering` skill group keeps its five items as real skills, with the `TODO: e.g.` prefix dropped from the first (`LLM agents and tool calling`). It stays `primary: true` (settled with the developer; refined in Phase 31)
- **`src/lib/content/portfolio.test.ts`**: parses the real `portfolio.json` with `portfolioSchema` and expects success. On failure it prints the Zod issues, so a broken field is easy to find

## Out of Scope

- The loader, `localize`, date formatting and build-time validation (Phase 04). This phase checks the file with `npm test` only
- Real content: updated CV, photo, AI projects, certificates, the final headline, pitch, bio and status (Phase 31)
- `chat.json` and UI copy in `messages/`
- Deciding D06 (phone), D09 (empty writing) or D14 (CV per language). The data keeps `contact.phone` and a single English CV; how they show is decided later

## Notes

- Scope: content data and one validation test. No UI, no new visible UI copy
- Depends on: Phase 02 (`portfolioSchema` rejects unknown keys and requires all three languages)
- Decisions settled with the developer when this spec was written:
  - Profile texts are drafted from existing facts
  - The five AI skills are kept
- **Drafts to review:** after implementing, list under this Notes section every field whose TR or FR text is a fresh draft rather than taken from the old site, plus the four drafted profile fields. The developer reviews them (ai-interaction § Content Changes)
- The old site was cloned read-only into the session scratchpad when this spec was written. Clone it again into the scratchpad if it's gone; never into the repo
- Constraints:
  - Every visible text exists in EN, TR and FR (Hard Constraint 11)
  - No invented facts: drafts restate only what the file or the old site already says
  - When the data looks wrong, fix the data, never a schema to fit it. A schema change needs the developer's agreement and would be recorded as a deviation
- Verification:
  - `npm test`: the new real-content test passes, along with the schema tests
  - `npm run lint`, `npm run build`, `npm run format:check` pass
  - A quick scan lists any `tr` or `fr` value identical to its `en`. Each one must be a proper noun, brand or tech name

**Drafts to review (recorded during implementation)**

- **Profile drafts, replaced in Phase 31:**
  - `headline`: from the old site intro, with the old site's TR and FR
  - `pitch`, `bio`, `status`: freshly drafted in EN, TR and FR from facts already in the file
- **Taken or adapted from the old site:**
  - Skill areas: Front-end, Back-end, Databases, Mobile
  - Spoken language names; interests Software Architecture, Data Engineering, Movies, Music
  - Improva `summary` and highlights 1, 2, 5, 6; Siemens `summary`; SabanciDX highlights 1 and 2
  - Lineup `overview`
  - Sabanci school and degree; the Turkish name of Lyon I
- **Fresh TR and FR drafts** (no old counterpart, or the English was rewritten):
  - **Profile:** `location`; spoken language levels; interests System Design, Real-time and event-driven systems, Cloud computing
  - **Skill areas:** AI engineering, Cloud and DevOps, Other
  - **Experience:**
    - All three `role`s (the English titles changed)
    - Improva highlights 3 and 4
    - All four Siemens highlights
    - SabanciDX `summary` and highlight 3
  - **Projects:** every `category` and `summary`; link labels (`Canlı demo`, `Mobil uygulama reposu`, `API reposu`, `ETL reposu`, `Dépôt …`, `Démo`)
  - **Education:** Lyon I and high school `degree`s
- **Locations:** the English keeps `Istanbul, TR` and `Lyon, FR`. TR and FR spell out the country (`İstanbul, Türkiye`, `Istanbul, Turquie`, `Lyon, Fransa`, `Lyon, France`)
- **Identical TR, FR and EN values, all intended:** `LEGO`, `GitHub`, `Full-stack` (category), `Cloud` (FR category), and the school names `Université Claude Bernard Lyon I` (FR) and `Sainte Pulchérie`
- **Shown untranslated on TR and FR pages:** skill `items` and experience `tags` are tech names in the schema, so they aren't localized. A few are English phrases rather than names: `LLM agents and tool calling`, `vector databases`, `evals`, `REST API design`, `Web scraping and ETL`, `DevOps and environment management`, `Cloud Integration`, `Connectivity`, `Unit testing`, `UI design`. Either reword them as tech names or localize those fields, which would be a schema change. Decide in Phase 31

**Added during testing**

- `portfolio.test.ts` also fails on any `TODO` string in `portfolio.json`, and on any `tr` or `fr` value identical to its `en` unless that value is in `IDENTICAL_ACROSS_LOCALES` (`LEGO`, `GitHub`, `Full-stack`, `Cloud`, the two school names). Content phases (Phase 31) add a term to that list only when it is a real name or tech term

# Phase 31a — Dynamic Content

## Status

Completed

## Goals

After this spec, adding, removing or rewording a project, role, skill or certificate is an edit to `src/content/portfolio.json` and nothing else. The model agent already reads whole sections from content (`src/lib/agent/knowledge.ts`), so the work is in the prewritten side: `chat.json`, its checks, and a project schema gap.

- **Ongoing projects.** `projectSchema.end` in `src/lib/content/schemas.ts` becomes `isoMonth.nullable()`, like experience. `isOrdered` already accepts `null`.
  - `ProjectCard.tsx` shows an ongoing range ("2025 – Present") instead of calling `formatYearRange` with `null`. Reuse the existing "present" copy in `messages/` if it reads right on a project card. Otherwise add `artifacts.projects.ongoing` in EN, TR and FR
  - Every other reader of `project.end` handles `null`. The agent's JSON passes it through as is
- **Derived citations.** A citation in `chat.json` is either a fixed anchor (`{ artifact, anchor }`, as today) or a rule resolved from content when the chat is resolved:
  - `{ "artifact": "projects", "derive": "featured" }`: the first `MAX_CITATIONS` (3) projects in `sortProjects` order that are featured; if none is featured, the first three projects
  - `{ "artifact": "projects", "derive": "ai" }`: the first three projects with `ai: true`
  - `{ "artifact": "experience", "derive": "latest-role" }`: the first role in `sortExperience` order
  - Each rule is valid for one artifact only; the schema rejects any other pairing
  - The rules live in a pure helper, `src/lib/content/chat-derive.ts`, called from `resolveChat` in `load.ts`. `checkChat` keeps checking fixed anchors only
- **Derived keywords.** Company names come from `portfolio.experience[].company`, lowercased. `resolveIntent` adds them to the experience intent's `local` and `en` keywords, so a new employer is matched without a `chat.json` edit. The hardcoded `improva`, `siemens` and `sabancidx` keywords are removed from all three languages. `sap` is removed too: it is a skill, and `SAP BTP` stays in content.
  - Generic tech keywords on the skills intent (`python`, `react`…) stay. They only route to the skills view, which shows whatever is true
- **Content conditions.** One small list of conditions, `CONTENT_CONDITIONS = ['ai-projects', 'certificates']`, each true when content has at least one AI project or one certificate. In `chat-derive.ts`.
  - An intent may carry `when: <condition>`. `resolveChat` drops it while the condition is false, together with its chip, its slash command and its follow-up targets, as it already does for empty artifacts
  - An intent may carry `variants: [{ when, chipLabel?, reply?, citations? }]`. The first variant whose condition holds overrides those fields
- **`src/content/chat.json` edits** (EN, TR and FR; the AI drafts TR and FR for review):
  - `projects`: citations become `[{ "artifact": "projects", "derive": "featured" }]`
  - `experience`: citations become `experience` (fixed) plus `latest-role` (derived). The reply says "**most recent first**" instead of "current role first", which would be wrong with no current role
  - `skills`: the reply says "**main area first**" instead of naming "AI engineering", which would go stale if the primary group changes
  - `credentials`: a `certificates` variant with the chip "Certificates and education" and a reply that names certificates, citing `certificates` and `education`. With no certificates the base chip "Education" and its reply stay
  - **New `ai-projects` intent**, with `when: "ai-projects"`. It is planned in project-overview § C ("suggestion chips, AI projects first") and was deferred in Phase 22a until AI projects exist:
    - artifact `projects`, citations `{ "derive": "ai" }`, steps `search_knowledge("ai")` → `read(projects.json)` → `filter(ai)` → `render(projects.tsx)`
    - `chipOrder` 0, other chips shift by one. No slash command: the slash list stays as the spec fixes it
    - sits before `projects` in the file, so "AI projects" matches it first
    - keywords EN `ai`, `artificial intelligence`, `llm`, `agent`, `rag`, `machine learning`; TR `ai`, `yapay zeka`, `yapay zekâ`, `llm`, `ajan`; FR `ia`, `intelligence artificielle`, `llm`, `agent`
    - follow-ups: `skills`, `experience`, `contact`
    - reply drafted as "Here are my **AI projects**, built around models and agents."
- **Tests**:
  - `chat-derive.test.ts`: each rule with fixtures (none featured, fewer than three, no AI project, no current role), each condition, variant choice, keyword derivation
  - `chat.test.ts`:
    - "has no AI intent until AI projects exist" becomes "the AI intent is hidden while no project is AI"
    - "keeps every intent" accounts for `when`
    - new guard, **"chat.json names no portfolio fact"**: no keyword, fixed anchor or reply in `chat.json` equals a project id, project title, role id or company name from `portfolio.json`. Section anchors (`experience`, `skills`, `education`…) are allowed
  - `matcher.test.ts`: the company questions still reach `experience` through derived keywords. The prefix-conflict test runs on the resolved keywords, so derived ones are checked too
  - `registry.test.ts`: "every featured project has a drawing" is removed, because artwork is optional (developer decision, 31). "Every drawing belongs to a real project" stays: it catches a misspelled id
  - `schemas.test.ts`: a project with `end: null` parses
- **Docs**: in `context/project-overview.md` § Data Models, the `Project.end` and `Intent` shapes (citation rules, `when`, `variants`). In `context/coding-standards.md` § Content Layer, one bullet: `chat.json` names no portfolio fact, and anything that depends on content is derived.

## Out of Scope

- The real content itself: Phase 31b
- Badges: a new content type, specced when the first badge exists (developer decision, 2026-12-23)
- Per-project matching ("tell me about Dev Vault"): E01. Project titles are deliberately not derived into keywords here
- Drawings for new projects: on request in 31b

## Notes

- Scope: code and `chat.json` only. `portfolio.json` is untouched, so the site looks the same, except that the experience citation is derived (still Improva) and the replies are reworded
- Depends on: E04 (agent reads content), Phase 16b (artwork registry), Phase 22b (matcher tests)
- Constraints:
  - HC2 and HC3: every fact comes from `src/content/`, and the guard test enforces it for `chat.json`
  - HC8: an invalid citation rule or condition fails the build
  - HC11: every new chip, reply and label exists in EN, TR and FR, and no reply holds a digit (existing test)
  - `src/lib/content/` stays the only reader of `src/content/`; `chat-derive.ts` is pure and unit tested
- Verification:
  - `npm test`, `npm run lint`, `npm run build`
  - In the browser at 1280px and 375px, light and dark, `/en` plus `/tr`:
    - the Projects chip cites the three featured projects
    - Work experience cites the timeline and the latest role
    - the chip row has no AI chip and still reads "Education" (no AI project or certificate yet)
  - Temporarily mark one project `ai: true` and add one certificate, and check that the AI chip appears first and the credentials chip changes. Then revert

**Deviations recorded during implementation**

- **Ask next follows content too** (developer decision during build). The Summary's buttons had fixed labels, "AI projects" and "Certificates and education", which content did not back.
  - In the workspace they now take the resolved chip labels, so they change with the `certificates` variant. In EN the contact button now reads "Contact" instead of "Contact details"
  - The projects slot shows `ai-projects` while it exists (`ASK_NEXT_INTENTS` in `suggestions.ts`)
  - The fallback message labels, used outside the workspace, became neutral: `askNext.projects` "Projects / Projeler / Projets" and `askNext.credentials` "Education / Eğitim / Formation"
- **`CONTENT_CONDITIONS` lives in `schemas.ts`**, beside `ARTIFACT_IDS`, because the schema's enum needs it. `meetsCondition` is in `chat-derive.ts` as specced
- **Company keywords are declared in `chat.json`**: the experience intent carries `"keywordsFrom": "companies"` (`KEYWORD_SOURCES` in `schemas.ts`), instead of code tied to the intent id
- **AI intent keywords are phrases, not bare words**, so "AI skills" still reaches Skills and only AI-project questions reach the new intent:
  - EN `ai project`, `ai app`; TR `ai proje`, `yapay zeka proje`; FR `projet ia`, `projets ia`
  - `llm`, `agent`, `rag`, `machine learning`, `artificial intelligence`, `intelligence artificielle` and `ajan` stay as specced
  - bare `ai`, `ia`, `yapay zeka` and the duplicate `yapay zekâ` were dropped (the matcher folds accents anyway)
- **`checkChat` checks the effective citations**: an intent's citations after its variant applies, and only while the intent is shown. A variant's anchor (`certificates`) is therefore checked only once a certificate exists
- **Ongoing date**: a new key, `artifacts.projects.ongoing` ("{start} – present" / "{start} – günümüz" / "{start} – aujourd'hui"), and a `formatYear` helper in `derived.ts`. `common.present` was not reused, since ICU interpolation keeps word order per language
- **Guard test**: keywords and fixed anchors must not equal a fact; replies, chip labels, variant texts and follow-up questions must not contain one as a whole word, case-insensitive. Checked against a temporary "Improva" reply and a `siemens` keyword, and both failed the test as expected
- **Content tests** for the AI intent use the real `chat.json` with one project switched to `ai: true`: it shows first, every AI keyword reaches it in each language, and the certificates variant swaps the chip and citations
- **Follow-ups after a model answer** (found in review): with `ai-projects` before `projects` in `chat.json`, a model answer showing Projects counted as AI projects. `answeredIntent` in `suggestions.ts` now prefers the intent named after the artifact (`projects`), then the first intent showing it, as before
- **Company questions tested in each language** (`matcher.test.ts`): a sentence naming each company reaches Work experience in EN, TR and FR, and a company added to the content later is matched with no `chat.json` edit
- **TR and FR wording drafted by the AI**, for review:
  - experience "en yenisi en üstte" / "du plus récent au plus ancien"
  - skills "ana alanım" / "domaine principal"
  - credentials variant "Sertifikalar ve eğitim" / "Certificats et formation"
  - AI chip "Yapay zeka projeleri" / "Projets IA" and its reply

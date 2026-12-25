# Phase 31b — Real Content (manual)

## Status

Completed

## Goals

What the developer provides, in rounds. Send it in chat or edit the files directly. The AI turns it into `src/content/portfolio.json` entries and drafts TR and FR. Thanks to 31a, every round is a content edit only, with no code change. The exceptions are artwork and removed drawings, marked below. The AI never fills a gap with placeholders.

### Round 1 — Projects (now)

Source: `context/docs/github_projects.md`.

- **Decide each current project that the document does not list.** Mark each one keep or drop:

  | Current project | id | Now | Drawing |
  | --- | --- | --- | --- |
  | Lineup | `lineup` | featured | yes |
  | Setting Configurator | `setting-configurator` | — | yes |
  | Birthday Tracker | `birthday-tracker` | — | no |
  | Employee Management Dashboard | `employee-dashboard` | — | yes |
  | Cloud Computing Project | `cloud-computing` | — | no |
  | yunuskerestecioglu.com (v2) | `portfolio-v2` | — | no |

  Dropping a project that has a drawing also deletes its component in `src/components/artifacts/projects/artwork/` and its registry line. The AI asks before deleting.
- **Projects already on the site that the document also lists**: Diplomatic Interactions, Watchlist Picker, and Spring Boot World Cup (today `world-cup-api`). Their ids stay as anchors. Their repo links move to the URLs in the document, and any new detail updates them.
- **New projects**: Dev Vault, AI Chat Portfolio, nextjs-ai-agent-vibe-template, Legacy Run, nextjs-vibe-template, spring-boot-vibe-template. For each one, fill in what the document does not have yet. Required fields are marked ★:
  - ★ **dates**: start month, and end month or "ongoing" (`YYYY-MM`; 31a allows ongoing)
  - ★ **category**, e.g. "Full-stack", "AI agent", "Developer tooling", "Template"
  - ★ **stack**: the document's `Tags`, as tech names
  - ★ **summary**: one or two sentences; the document's Description is a starting point
  - **overview** or a **case study** (problem → approach → result), from Extra Info. Needed for anything you want visitors to ask about in depth: the agent can only say what is written here
  - **featured** (yes/no) and **AI project** (yes/no). Featured ones come first, and AI ones first among those. At least one AI project turns on the AI projects chip (31a)
  - **links**: GitHub, plus any live site or npm page from Deployed Websites. AI Chat Portfolio has no live link until Phase 33 deploys it
  - **one card or three** for the three vibe templates: one card each, or one "Spec-driven starter templates" card with three links
- **Artwork** (optional, code): which featured projects should get a line drawing (D11). The rest show no slot.
- **Format**: free text per project is fine. English is enough; the AI drafts TR and FR and marks them for your review.

### Later rounds (any time, also after launch)

Each is a JSON or file edit with no code change. Send it when it's ready:

- **CV**: replace `public/cv.pdf`. A per-language CV can be added as `public/cv-tr.pdf` / `public/cv-fr.pdf` with `profile.cv.tr` / `.fr` (D14)
- **Certificates**: name, issuer, month (`YYYY-MM`), verify URL each. Official names are not translated. The first one switches the credentials chip to "Certificates and education" (31a)
- **Experience changes**: new role, or a changed title, summary or highlights. A new company is matched by the prewritten engine automatically (31a)
- **Skills**: groups, items, which group is primary (AI engineering today)
- **Profile**: headline, role, pitch, bio, interests, spoken languages. The bio names current and past employers, so update it with a job change
- **Photo**: `public/profile-photo.jpeg` (square, at least 400×400). **Assistant avatar**: `public/assistant-avatar.png` (transparent PNG, reads on light and dark)
- **Badges**: not supported yet. The first badge needs a new content type (its own spec)

## Verification

What the AI checks after each round:

- `npm test`, `npm run lint` and `npm run build` pass. Missing TR or FR, a bad month, a duplicate id or a broken anchor fails the build (HC8, HC11)
- `chat.test.ts`'s guard still passes: no project or company name was typed into `chat.json`
- Browser, `/en` and `/tr` at 1280px and 375px, light and dark:
  - Projects shows the new cards, featured and AI first
  - ongoing projects read "– Present"
  - removed projects are gone from the canvas, Show everything and the server HTML
- A typed question about a new project (real model, D15) answers from its summary, overview or case study, and says so when a detail is missing. The prewritten Projects chip cites the new featured projects
- The AI lists every TR and FR text it drafted, for your review

## Notes

- Scope: content only (`src/content/portfolio.json`, `public/`), plus deleting drawings of dropped projects and any requested new drawings. No branch for content-only rounds unless a drawing is added; doc updates are committed when the round is done
- Depends on: Phase 31a. Phase 31 is complete when Round 1 is in and you confirm which later rounds wait until after launch. E01 (project questions) follows, since it needs the real projects
- Developer decisions (2026-12-23):
  - two specs, 31a (code) and 31b (content)
  - each current project not in the document is decided one by one
  - badges come later, as their own spec
  - artwork stays inline SVG, optional per project
- Constraints:
  - HC2 and HC3: the agent and the prewritten answers know only what is written here, so anything worth asking about needs a line in content
  - HC11: every text in EN, TR and FR, with TR and FR never copied from English
  - ai-interaction § Content Changes: fix the data, not the component
- Round 1 decisions (2026-12-23):
  - only the 10 projects in `context/docs/github_projects.md` stay, in that file's order; the 5 others and their drawings are dropped
  - the first 5 are featured and the first 3 are AI projects, so `sortProjects` keeps the file order with no code change
  - the AI drafted every project from its repo and the developer approved the drafts; TR and FR are AI drafts for review
  - Lineup and Spring Boot World Cup show their rebuild dates (2026-09 → ongoing, 2026-12); their ids stay `lineup` and `world-cup-api`
- **Deviations recorded during implementation:**
  - Artwork: every project gets a drawing (developer's choice), not only some featured ones; 7 new drawings, 2 deleted. Round 1 runs on the branch `feature/phase-31b-projects`
  - Link label "npm package" instead of "npm": the copied-English guard in `portfolio.test.ts` only allows listed names, so the label is translated rather than the test widened
  - `suggestions.test.ts` now derives the AI projects chip from content: it assumed no AI project, and the first one turned the chip on as 31a intended
  - New shared constant `ART_ON_HIGHLIGHT_LINE` (an on-accent stroke) for the check mark in the Spring template drawing
  - Legacy Run's repo moved to `github.com/yunuskrt/legacy-run`; the site and `github_projects.md` use the new URL
  - The 3 vibe templates became one card, "Spec-Driven Vibe Coding Templates" (`vibe-templates`), with a GitHub list link and one link per repo, to match the new CV. It reuses the agent template drawing; `NextjsTemplateArt` and `SpringTemplateArt` were deleted (developer's choice)
  - Later rounds done before launch: the new CV (built from the site's content, AI-first), 2 certificates, the Improva role from the developer's own description, skills in the CV's 6 groups, and an AI-first headline, role, pitch and bio. The profile name stays "Yunus Kerestecioglu"
  - Skills the CV leaves out (Vue.js, Express, Flask, MongoDB, Firebase, Flutter, Cloud Run) stay on the site, though no project or role backs them (developer's choice)
  - Turkish content writes "yapay zeka" without the circumflex, as the rest of the site does; two UI lines in `messages/tr.json` still say "zekâ"
  - Photo and assistant avatar stay as they are (developer confirmed); the CV's new `.ai` domain is left for Phase 33, since `SITE_URL` still says `.com`

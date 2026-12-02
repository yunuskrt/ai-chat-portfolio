# Phase 17 — Experience Artifact

## Status

Completed

## Goals

- **Experience id in the content schema**: `experienceSchema` in `src/lib/content/schemas.ts` gains `id: slug`, and `portfolioSchema` checks experience ids are unique (`uniqueBy('experience id', …)`), like project ids. `portfolio.json` gets `improva`, `siemens` and `sabancidx`. `schemas.test.ts` rejects a missing, non-kebab or duplicate id. `context/project-overview.md` § Data Models adds `id` to `Experience`
- **Helpers in `src/lib/content/derived.ts`**, tested in `derived.test.ts`:
  - `getSkillRows(skills)`: every group as a `StackRow`, primary first, nothing hidden (`getCoreStack` with no limit)
  - `sortExperience(roles)`: current roles (`end: null`) first, then by `start`, newest first; ties keep file order; does not mutate its input
- **Shared stack pills**: the project card's stack `<ul>` moves into `src/components/artifacts/StackPills.tsx` (`items: string[]`, renders nothing when empty). `ProjectCard` and the timeline both use it, so the pills look the same
- **`src/components/artifacts/Experience.tsx`** (server component) with its parts in `src/components/artifacts/experience/`, as drawn in `d07-experience-*` and `d13-everything-long-page-*`. Two `SectionCard`s, in this order:
  - **Skills by area** (`anchor="skills"`): meta "{area} first" for the primary area; body is `SkillRows` with `getSkillRows`, so every item shows and no "+N" appears
  - **Work experience** (`anchor="experience"`): meta "Most recent first"; body is `experience/WorkTimeline.tsx`, an `<ol>` of roles from `sortExperience`
- **`experience/work-timeline/TimelineItem.tsx`** (`<li data-anchor={role.id}>`), with `@container` breakpoints like the other cards:
  - **Date column**: mono, muted. A current role reads "Dec 2024 – present" (`formatMonth` in an ICU message); a past one uses `formatMonthRange`. It sits left of the rail when wide (about 10rem) and above the title when narrow
  - **Rail and dot**: a 1px `border-line` rail joining the dots. A current role has a filled `bg-ink` dot; a past one has a hollow `border-line-strong` ring. Both are `aria-hidden`
  - **Title** `h4` (`text-lg`, semibold, tight), and a **Now** pill (`bg-success-soft`, `text-success`, with a dot) when `end` is null. The text carries the meaning, not just the colour
  - **Meta line**: company · type · location, muted, with the company in `text-ink`
  - **Highlights**: every highlight as a `<ul>` item with a small hollow muted marker, `text-base`
  - **Tags**: `StackPills` with the role's `tags`
- **Page wiring**: `src/app/[locale]/page.tsx` adds `experience: <Experience skills={skills} experience={experience} />` to `views`. `/dev/canvas` passes the real English `Experience` too. Nothing opens the tab from the page yet (Phase 27)
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. `artifacts.summary.stack.primaryFirst` moves to `artifacts.skills.primaryFirst`, because both skill cards use it (`CoreStack` reads the new key). This is a draft to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `artifacts.skills.primaryFirst` (moved) | {area} first | Önce {area} | {area} en priorité |
  | `artifacts.experience.skills.title` | Skills by area | Alana göre yetenekler | Compétences par domaine |
  | `artifacts.experience.work.title` | Work experience | İş deneyimi | Expérience professionnelle |
  | `artifacts.experience.work.order` | Most recent first | En yeniden eskiye | Du plus récent au plus ancien |
  | `artifacts.experience.work.ongoing` | {start} – present | {start} – günümüz | {start} – aujourd'hui |
  | `artifacts.experience.work.now` | Now | Şu an | Actuel |

## Content

Read through `getPortfolio(locale)`: `skills` (`area`, `primary`, `items`) and every role's `id` (new), `company`, `role`, `type`, `start`, `end`, `location`, `highlights` and `tags`. `summary` and `url` are not shown.

Today: 7 skill groups, AI engineering primary. 3 roles: Improva (current, 6 highlights, 6 tags), Siemens (4 and 8) and SabanciDX (3 and 6). All three are in "Istanbul, TR".

## States

| State | What shows |
| --- | --- |
| Wide card (≥ 32rem) | Skill labels beside their pills; the date column left of the rail |
| Narrow card (< 32rem) | Labels above the pills; dates above the title, rail kept on the left |
| Current role (`end: null`) | Filled dot, the **Now** pill, "… – present" |
| Past role | Hollow dot, the month range |
| Last role | The rail stops at its dot |
| No primary skill group | No tinted row and no "{area} first" meta |
| A role with no highlights or no tags | That list is left out |

## Out of Scope

- Opening the tab from the chat or header, and citation scroll with the accent ring on `#skills` or a role (Phase 27)
- Reuse in Show everything, and the clash of anchors across artifacts there (Phase 20). Experience ids are unique among roles only
- The two-column layout in artifact-only view (Phase 34)
- The design's placeholder AI skills (C8: content decides; real AI skills arrive in Phase 31)

## Notes

- Scope: the whole Experience artifact in one branch. It's one coherent unit, the logic is two small helpers and an id, and it's verified together in `npm test` and on `/dev/canvas`
- Depends on: Phase 15 (`SectionCard`, `SkillRows`, `--container-card`) and Phase 16a (the stack pills it shares)
- Decided at spec time:
  - **Experience gets an `id`** (developer's choice): citations need a stable anchor per role (`experience.tsx#improva`), the same as project ids. A slug from the company name would change if the name were edited
  - **Tags and location are shown** (developer's choice), beyond the design's title, company, type, dates and highlights. Summary and the company link are left out
  - **All highlights, all skills**: content decides how long it gets. The Summary keeps the capped core stack
  - **Current-role dot in ink, not accent**: theme.md (higher priority than the design) keeps accent for agent activity, focus and AI. "Now" uses success, as theme.md lists
  - **Sorted, not file order**, so the "Most recent first" meta stays true if content is added out of order
- Constraints:
  - Every fact from `src/content/` (HC2); every label in EN, TR and FR (HC11); dates through `Intl` with the locale, with "present" in an ICU message, not concatenated
  - A schema change updates the schema, its tests, `portfolio.json` and project-overview § Data Models in the same feature
  - Template, one component per file; `TimelineItem` in `experience/work-timeline/`; class constants shared by parts go in a sibling `styles.ts`; `@/` imports; semantic tokens only
  - Headings: canvas `h2`, section cards `h3`, role titles `h4`
  - Colour is never the only cue: the current role has the **Now** text as well as its dot
- Verification:
  - `npm test`: schema accepts `id` and rejects missing, non-kebab or duplicate ids; `getSkillRows` (primary first, nothing hidden); `sortExperience` (current first, newest first, ties kept, no mutation); messages test with the new and moved keys
  - `npm run lint`, `npm run build`
  - `/dev/canvas` at 1280px: open `experience.tsx`: Skills by area with all 7 rows, AI tinted and every item shown; Work experience with Improva (Now, "Dec 2024 – present"), Siemens and SabanciDX, each with its highlights, location and tags. Summary's core stack still caps at 3 with "+N", and its meta still reads "AI engineering first"
  - `/dev/canvas` at 375px with the sheet on `experience.tsx`, and an 800px window: narrow layout, no horizontal scroll
  - Light and dark: tinted row, Now pill, dots and rail read well
  - Project cards' stack pills look the same as before the move
  - TR and FR: the dev route is English only and the real page can't open `experience.tsx` until Phase 27, so the messages test guards the keys now. A quick `getPortfolio('tr')` render check shows Turkish month names and "günümüz"

- **Deviations recorded during implementation**
  - Role titles use `text-md` (16px), not `text-lg`: theme.md sets 16 for role titles
  - The **Now** pill reuses `workspace/StatusPill`, as the Summary hero does, instead of a new pill

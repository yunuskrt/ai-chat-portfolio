# Phase 16a — Projects Cards

## Status

Completed

## Goals

- **AI flag in the content schema**: `projectSchema` in `src/lib/content/schemas.ts` gains `ai: z.boolean().optional()`; `schemas.test.ts` accepts it and rejects a non-boolean. `context/project-overview.md` § Data Models adds `ai?: boolean` to `Project`. No project in `portfolio.json` sets it yet (AI projects arrive in Phase 31)
- **Helpers in `src/lib/content/derived.ts`**, tested in `derived.test.ts`:
  - `sortProjects`: featured first, then AI first inside each group, file order otherwise; still does not mutate its input
  - `formatYearRange(start, end, locale)`: the year alone when both months fall in one year ("2024"), else a localized year range ("2023–2024"), through `Intl.DateTimeFormat` with `year: 'numeric'` and UTC like `formatMonth`. Tested in EN, TR and FR
  - `getLinkKind(url)`: `'code'` when the host is `github.com`, else `'demo'`
- **`src/components/artifacts/Projects.tsx`** (server component) with its parts in `src/components/artifacts/projects/`, as drawn in `d04-answer-done-projects-citations-*`, `d13-everything-long-page-*` and `m07-bottom-sheet-projects-light-dark.png`:
  - **Head**: an `h3` with the artifact title (reuses `workspace.artifacts.projects`) and a muted meta: the project count, plus "AI projects first" when any project has `ai`
  - **Featured cards** from `sortProjects`, then, when there are both featured and other projects, an `h3` **More projects** before the rest. Same card for both groups
- **`projects/ProjectCard.tsx`** (`data-anchor={project.id}`): a `rounded-xl` card with `border-line`, `bg-card` and `shadow-1`, with `@container`. It takes an optional `artwork` node: when given, the visual sits in a `bg-soft` slot, on the left (a third of the card) when the card is wide and on top (about 176px tall) when narrow. When not given, there is no slot. Nothing passes artwork in this spec (16b)
  - **Tag row**: the category as a mono 12px pill (`bg-soft`, muted; `bg-accent-soft` and `text-accent-text` when `ai`), and the `formatYearRange` years on the right in mono, muted
  - **Title** `h4` (`text-xl`, semibold, tight), **summary** in muted `text-base`
  - **Stack**: every `stack` item as a mono 12px pill (`bg-soft`, 6px radius), wrapping
  - **Links**, in content order, each an `<a target="_blank" rel="noopener noreferrer">` with the localized label: `demo` links as primary buttons with `ArrowUpRight`, `code` links as secondary buttons with the `Code` icon. Each carries a screen-reader-only "opens in a new tab"
- **`projects/CaseStudy.tsx`**, rendered only when the project has `overview` or `caseStudy`: a native `<details>`. Its `<summary>` reads **Case study** in `text-accent-text` with a `ChevronDown` that turns when open (transform only, `--duration-fast`, instant with reduced motion). The body is a `bg-soft`, `rounded-lg` box: the overview paragraph, then Problem, Approach and Result as labelled rows (label column muted, beside the text when wide, above it when narrow). `<details>` keeps it server-rendered and readable without JavaScript
- **Page wiring**: `src/app/[locale]/page.tsx` adds `projects: <Projects projects={projects} />` to `views`. Nothing opens the tab from the page yet (Phase 27). `/dev/canvas` passes the real English `Projects` too, so the tab and the sheet can be checked
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. This is a draft to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `artifacts.projects.count` | `{count, plural, one {# project} other {# projects}}` | `{count, plural, other {# proje}}` | `{count, plural, one {# projet} other {# projets}}` |
  | `artifacts.projects.aiFirst` | AI projects first | Önce yapay zeka projeleri | Projets IA en premier |
  | `artifacts.projects.more` | More projects | Diğer projeler | Autres projets |
  | `artifacts.projects.newTab` | opens in a new tab | yeni sekmede açılır | s'ouvre dans un nouvel onglet |
  | `artifacts.projects.caseStudy.toggle` | Case study | Vaka çalışması | Étude de cas |
  | `artifacts.projects.caseStudy.overview` | Overview | Genel bakış | Aperçu |
  | `artifacts.projects.caseStudy.problem` | Problem | Problem | Problème |
  | `artifacts.projects.caseStudy.approach` | Approach | Yaklaşım | Approche |
  | `artifacts.projects.caseStudy.result` | Result | Sonuç | Résultat |

## Content

Read through `getPortfolio(locale)`: every project's `id`, `title`, `category`, `ai`, `featured`, `start`, `end`, `summary`, `overview`, `caseStudy`, `stack` and `links`.

Today: 9 projects, 3 featured (Lineup, Watchlist Picker, Diplomatic Interactions), none AI, only Lineup has an `overview`, none has a `caseStudy`, and Cloud Computing has no links.

## States

| State | What shows |
| --- | --- |
| Wide card (≥ 32rem) | Artwork slot on the left when there is artwork; label columns beside the case-study text |
| Narrow card (< 32rem) | Artwork slot on top; tags, links and stack wrap |
| No artwork | No slot; the body takes the full card |
| No links | No link row |
| No overview and no case study | No Case study toggle |
| Case study open | Soft box with the overview and whichever of Problem, Approach and Result exist; the chevron points up |
| No featured project, or only featured ones | No **More projects** heading |
| A project with `ai` | Accent category pill, sorted before the other projects in its group, and "AI projects first" in the head |

## Out of Scope

- The artwork itself (Phase 16b); this spec only builds the slot
- Opening the tab from the chat or header, and citation scroll with the accent ring on a card (Phase 27). Citations never open a case study and never add a "cited" label (C6)
- The two-column grid and the full-width Lineup in artifact-only view (D15, Phase 34) and reuse in Show everything (Phase 20)
- The design's placeholder AI cards, "[screenshot]" slots and "GitHub · 3 repos" grouping (C8: content decides)

## Notes

- Scope: the Projects artifact without its artwork. Split from 16b because the drawings are design work verified on their own, while this spec is proven by `npm test` and the cards
- Depends on: Phase 15 (`--container-card`, the card look). `SectionCard` is not reused: a project card has its own slot and head
- Decided at spec time:
  - **AI flag added now** (developer's choice): sorting and the accent tag are built and tested once; nothing changes on screen until Phase 31 marks AI projects
  - **All projects, featured first**, as the todo line and project-overview § F say; the rest sit under **More projects** so the featured ones stay distinct
  - **Link kind comes from the URL** (`github.com` → code, else demo), so the design's primary "Live demo" and secondary "GitHub" work without a new content field. Labels stay the content's own
  - **Years, not months**, as drawn; one helper keeps the format per locale
  - **Native `<details>`** for the case study: no client JavaScript, readable with JS off (HC4), keyboard and screen-reader support built in
- Constraints:
  - Every fact from `src/content/` (HC2); every label from `messages/` in EN, TR and FR (HC11); external links with `rel="noopener noreferrer"`
  - A schema change updates the schema, its tests and project-overview § Data Models in the same feature
  - Template, one component per file, parts in `artifacts/projects/`, `@/` imports; semantic tokens only; accent only for AI and the Case study toggle
  - Headings: canvas `h2`, artifact head and **More projects** `h3`, card titles `h4`
  - Focusable controls use `transition-[color,background-color]`; the chevron's turn is on a non-focusable icon
- Verification:
  - `npm test`: schema accepts `ai`; `sortProjects` (featured first, AI first in each group, order kept, no mutation); `formatYearRange` (one year, two years, EN/TR/FR); `getLinkKind`; messages test with the new keys
  - `npm run lint`, `npm run build`
  - `/dev/canvas` at 1280px: open `projects.tsx`: 3 featured cards, **More projects**, 6 cards; Lineup has 3 code buttons and a Case study that opens to its overview; Watchlist Picker shows a primary Demo and a secondary GitHub; Cloud Computing has no link row
  - `/dev/canvas` at 375px with the sheet on `projects.tsx`, and an 800px window: narrow cards, no horizontal scroll
  - Light and dark: pills, accent toggle and buttons read well
  - Keyboard: links and the Case study summary are reachable with a visible ring; Enter or Space toggles it
  - TR and FR: the dev route is English only and the real page can't open `projects.tsx` until Phase 27, so the messages test guards the TR and FR keys now and Phase 27 checks them on screen

- **Deviations recorded during implementation**
  - The card's parts live in `projects/project-card/` (`CaseStudy.tsx` and a split-out `ProjectLinks.tsx`), not `projects/`: the coding standards put a part used by one parent in a subfolder named after it
  - The overview is a labelled row (**Overview**) like Problem, Approach and Result, not a bare paragraph, so the box reads the same with or without a case study and the `overview` key is used
  - `getLinkKind` also counts `www.github.com` as code
  - English year ranges read "2023 – 2024" (ICU's spacing for `en`); TR and FR read "2023–2024". The test accepts both

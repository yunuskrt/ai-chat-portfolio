# Phase 20 — Everything View

## Status

Completed

## Goals

- **Shared sections, moved up (no visual change)**. Everything reuses parts that today belong to a single parent. The coding standards keep a component that several files use at the top of its folder, so these move:
  - `summary/SummaryHero.tsx` → `artifacts/SummaryHero.tsx`, with `summary/summary-hero/SummaryPhoto.tsx` → `artifacts/summary-hero/SummaryPhoto.tsx`
  - `summary/SummaryAbout.tsx` → `artifacts/SummaryAbout.tsx`, with `summary/summary-about/SummaryFigures.tsx` → `artifacts/summary-about/SummaryFigures.tsx`
  - The Experience cards split out of `Experience.tsx`:
    - `artifacts/SkillsByArea.tsx` is the Skills by area card: `SectionCard` + `SkillRows` + the "{area} first" meta
    - `artifacts/WorkExperience.tsx` is the Work experience card, with `experience/WorkTimeline.tsx` → `work-experience/WorkTimeline.tsx` and `experience/work-timeline/TimelineItem.tsx` → `work-experience/work-timeline/TimelineItem.tsx`
    - `Experience.tsx` then renders `<SkillsByArea>` and `<WorkExperience>`
- **`src/components/artifacts/Everything.tsx`** (server component), as drawn in `d13-everything-long-page-*`, in theme.md § Show everything order. It's six groups, each a `div` with `data-anchor` and the usual 16px gap:
  - `summary`: `SummaryHero` + `SummaryAbout` (no core stack: the full skills follow; no Ask next: those are chat actions)
  - `skills`: `SkillsByArea` with every skill
  - `projects`: `Projects`
  - `experience`: `WorkExperience`
  - `credentials`: `Credentials` (certificates, education, languages)
  - `contact`: `Contact`
  - Each group is left out when its source is empty, as the cards already do. A group with nothing to show also drops its nav chip
- **`everything/PageNav.tsx`** (client): an "On this page" row (a mono muted label, then chips) with one link per shown group, `href="#<group>"`
  - A click calls `preventDefault`, then scrolls the matching `[data-anchor]` inside the same scroll container (`scrollIntoView`, `block: 'start'`, smooth unless reduced motion). So in the workspace it never touches the URL hash, which D08 keeps for opening artifacts (Phase 27)
  - It's a `<nav>` with an accessible name. The chips are `rounded-full`, `border-line`, with `transition-[color,background-color]`, and they wrap
- **Page wiring**: `src/app/[locale]/page.tsx` and `/dev/canvas` add `everything: <Everything … />` to `views`, fed by the content they already load. The canvas header's Show everything button already opens the tab (Phase 13)
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. This is a draft to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `artifacts.everything.onThisPage` | On this page | Bu sayfada | Sur cette page |
  | `artifacts.everything.nav.summary` | Summary | Özet | Résumé |
  | `artifacts.everything.nav.skills` | Skills | Yetenekler | Compétences |
  | `artifacts.everything.nav.projects` | Projects | Projeler | Projets |
  | `artifacts.everything.nav.experience` | Experience | Deneyim | Expérience |
  | `artifacts.everything.nav.credentials` | Credentials | Belgeler | Diplômes |
  | `artifacts.everything.nav.contact` | Contact | İletişim | Contact |

## States

| State | What shows |
| --- | --- |
| Desktop canvas (`everything.tsx` tab) | Nav, then the six groups at the 760px column width |
| Mobile sheet | The same, narrow; nav chips wrap |
| Nav chip clicked (JS) | The group scrolls to the top of the canvas or sheet; the URL doesn't change |
| Reduced motion | The scroll jumps instead of animating |
| An empty source (no certificates, for example) | That card is missing; the group stays if anything else in it shows |

## Out of Scope

- A separate Everything page (`/[locale]/everything`): dropped by the developer, as a plain page would break the AI chat feel. It may be reassessed later, but probably won't exist
- Opening artifacts from URL hashes, and citation scroll with the accent ring (Phase 27)
- The two-column layout in artifact-only view (Phase 34)

## Notes

- Scope: the Everything view inside the workspace, and the refactor it needs. This is the whole of Phase 20: there is no Everything page
- Depends on: Phases 15–19 (every section artifact) and Phase 13 (the canvas, and Show everything opening the tab)
- D08 settled at spec time (developer's choice): **hash per artifact, no separate pages**. Its row moves to todo.md § Settled at this spec's `/feature complete`
- **Open point, not solved here**: with no Everything page, only the open artifact is in the server HTML, so HC4 ("content is in the server HTML") and project-overview § H (crawlable in every language) still need a way. Phase 28 (SEO) or Phase 30 (no-JS reading path) must settle it without adding a page
- Decided at spec time:
  - **Compose from parts, not whole artifacts**: whole Summary + Experience would repeat the skills (the core stack and the full list) and put the chat's Ask next buttons on a reading page
  - **Group anchors reuse names**: `skills`, `experience` and `contact` match the cards inside them. A `[data-anchor=…]` lookup finds the outer group first, which is the scroll target either way
  - **Smooth scroll respects reduced motion** through `matchMedia('(prefers-reduced-motion: reduce)')`, as the global CSS can't change a script's scroll behaviour
- Constraints:
  - No visual change to Summary or Experience from the moves; `@/` imports update with them
  - Every fact from `src/content/` (HC2); every label in EN, TR and FR (HC11)
  - Template, one component per file, `@/` imports, semantic tokens only; `PageNav` is the only new client component
  - Headings: canvas `h2`, cards and the Projects head `h3`, rows and cards `h4`, matching each artifact
- Verification:
  - `npm test`: the messages test with the new keys; existing tests still pass after the moves
  - `npm run lint`, `npm run build`
  - `/dev/canvas` at 1280px: Summary and Experience look as before. Open `everything.tsx`: the nav, then summary, skills, projects, experience, credentials (sample certificates) and contact, in that order. Each chip scrolls to its group and the URL keeps no hash
  - 375px with the sheet on `everything.tsx`: chips wrap, a chip scrolls inside the sheet, nothing scrolls sideways
  - Light and dark; keyboard (chips reachable with the ring, Enter scrolls); reduced motion (the scroll jumps)
  - TR and FR: the messages test guards the keys

- **Deviations recorded during implementation**
  - `PageNav` scrolls the nearest scroll container with `scrollTo`, not `scrollIntoView`: `scrollIntoView` also scrolled the window and every other ancestor, which could shift the fixed workspace shell
  - The group order is an `EVERYTHING_GROUPS` constant in `everything/shared.ts`, and `Everything` maps it over a record of sections, so lint needs no keys on array JSX and empty groups drop out in one place

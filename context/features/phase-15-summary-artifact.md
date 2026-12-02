# Phase 15 — Summary Artifact

## Status

Completed

## Goals

- **Derived helpers in `src/lib/content/derived.ts`**, unit tested in `derived.test.ts`:
  - `getSummaryFigures({ projects, skills, certificates })`: built on `getFigures`, returns `{ id: 'projects' | 'skillAreas' | 'certificates', count }[]` in that order and drops any figure whose count is 0
  - `getCoreStack(skills, limit = CORE_STACK_LIMIT)`: groups ordered primary first (as `getSkillAreas`), each `{ area, isPrimary, shown: string[], hidden: number }`. The primary group shows every item; the others show the first `limit` items and count the rest in `hidden`. `CORE_STACK_LIMIT = 3` is exported beside it
- **`src/components/artifacts/SectionCard.tsx`** (shared, Phases 16–20 reuse it): a section card with an `h3` title, an optional muted meta line on the right (wraps under the title when narrow), a `data-anchor` slug and children. 16px radius (`rounded-xl`), 1px `border-line`, `bg-card`, at most `shadow-1`, 24px padding (20px in narrow cards)
- **`src/components/artifacts/SkillRows.tsx`** (shared, Phase 17 reuses it without a limit): labelled rows split by hairlines, label column beside the pills when the card is wide and above them when narrow (container query on the card, see Notes):
  - **Primary row**: tinted `bg-accent-soft` with `rounded-lg`, the area label, a **Primary focus** badge (accent fill, on-accent text, mono, 12px) and every item as an accent tag (`text-accent-text`, hairline accent border)
  - **Other rows**: the shown items as `bg-soft` pills (6px radius, 13px), then a `+N` pill (outlined, muted) when `hidden > 0`. The `+N` is `aria-hidden` and paired with a screen-reader-only "N more"
- **`src/components/artifacts/Summary.tsx`** (server component) with its parts in `src/components/artifacts/summary/`, as drawn in `context/screenshots/claude-design/specs/artifact-source-component-01.png` and `d01-initial-load-*`:
  - **`SummaryHero.tsx`** (`data-anchor="hero"`): an 18px-radius light card (`rounded-2xl`, not a dark band). Status pill (`profile.status`), name as an `h3` in `text-display` (38px, 30px when narrow; line-height 1.06, tracking −0.028em), the headline in plain ink (`text-lg`, semibold, no accent), the pitch in muted `text-base`, then three actions: **Download CV** (primary, `<a href={profile.cv} download>` with the `Download` icon), **See AI projects** (secondary, with a small accent square as the AI marker) and **Contact** (ghost)
  - **`SummaryPhoto.tsx`** (client): `profile.photo` through `next/image`, 128px square, `rounded-2xl`, `object-cover`, decorative (`alt=""`, as the name sits beside it). Top right beside the text when the card is wide; 72px above the status pill when narrow. If the image fails, the slot disappears
  - **`SummaryAbout.tsx`** (`data-anchor="about"`): a `SectionCard` titled **About**; meta = `profile.location` · spoken language names joined with `format.list(…, { type: 'unit', style: 'short' })`; body = `profile.bio` in ink `text-base`
  - **`SummaryFigures.tsx`**: inside the About card under a hairline, one row of `getSummaryFigures` split by vertical hairlines. Each figure is the number (`format.number`, `text-2xl` semibold) over an ICU plural label in muted `text-sm`. A hidden figure leaves no gap
  - **`CoreStack.tsx`** (`data-anchor="stack"`): a `SectionCard` titled **Core stack**, meta "{primary area} first" when a primary group exists, body = `SkillRows` from `getCoreStack(skills)`
  - **`AskNext.tsx`**: not a card. A muted "Ask next" label, then pill buttons (secondary, `rounded-full`, `ArrowRight` icon after the label) for projects, experience, credentials and contact, wrapping on narrow widths
- **Shared status pill**: the header's inline status pill moves to `src/components/workspace/StatusPill.tsx` (`text`, `className`), used by `Header` and `SummaryHero`. Same look as now
- **Shared image-failure check**: `Avatar`'s failed-image logic (the `onError` handler and the before-hydration `complete && naturalWidth === 0` check) moves to `src/hooks/use-image-failed.ts`, used by `Avatar` and `SummaryPhoto`
- **Container size token** in `src/app/globals.css`: `--container-card: 32rem`, the card width where the hero, rows and section heads switch from the narrow layout to the wide one
- **Page wiring**: `src/app/[locale]/page.tsx` passes `views={{ summary: <Summary … /> }}` with the resolved `profile`, `skills`, `certificates` and `projects` for the locale. The desktop canvas shows it as the first tab on load; the mobile sheet shows it when opened
- **`/dev/canvas`**: the dev page passes the real English `Summary` as the `summary` view (filler stays for the other artifacts), so the Summary can be checked in the canvas frame and in the sheet at 375px
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. This is a draft to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `artifacts.summary.hero.downloadCv` | Download CV | CV'yi indir | Télécharger le CV |
  | `artifacts.summary.hero.seeAiProjects` | See AI projects | Yapay zeka projelerini gör | Voir les projets IA |
  | `artifacts.summary.hero.contact` | Contact | İletişim | Contact |
  | `artifacts.summary.about.title` | About | Hakkımda | À propos |
  | `artifacts.summary.figures.projects` | `{count, plural, one {project} other {projects}}` | `{count, plural, other {proje}}` | `{count, plural, one {projet} other {projets}}` |
  | `artifacts.summary.figures.skillAreas` | `{count, plural, one {area of work} other {areas of work}}` | `{count, plural, other {çalışma alanı}}` | `{count, plural, one {domaine technique} other {domaines techniques}}` |
  | `artifacts.summary.figures.certificates` | `{count, plural, one {certificate} other {certificates}}` | `{count, plural, other {sertifika}}` | `{count, plural, one {certificat} other {certificats}}` |
  | `artifacts.summary.stack.title` | Core stack | Temel teknolojiler | Stack principal |
  | `artifacts.summary.stack.primaryFirst` | {area} first | Önce {area} | {area} en priorité |
  | `artifacts.skills.primary` | Primary focus | Ana odak | Priorité principale |
  | `artifacts.skills.more` | {count} more | {count} tane daha | {count} de plus |
  | `artifacts.summary.askNext.label` | Ask next | Şunu da sor | À demander ensuite |
  | `artifacts.summary.askNext.projects` | AI projects | Yapay zeka projeleri | Projets IA |
  | `artifacts.summary.askNext.experience` | Work experience | İş deneyimi | Expérience professionnelle |
  | `artifacts.summary.askNext.credentials` | Certificates and education | Sertifikalar ve eğitim | Certificats et formation |
  | `artifacts.summary.askNext.contact` | Contact details | İletişim bilgileri | Coordonnées |

  `artifacts.skills.*` sits outside `summary` because `SkillRows` is shared with Phase 17. The Ask next keys are named after artifact ids, so Phase 27 can map each button to its intent

## Content

Read through `getPortfolio(locale)`, never imported in a component:

- `profile`: `name`, `status`, `headline`, `pitch`, `photo`, `cv`, `bio`, `location`, `spokenLanguages[].name`
- `skills` (all groups, primary first), `projects` and `certificates` (counts only)

Today's data gives 9 projects, 7 skill areas and 0 certificates, so the certificates figure is hidden until Phase 31 adds them. "Other" is an ordinary row.

## States

| State | What shows |
| --- | --- |
| Wide card (≥ 32rem) | Photo top right at 128px, name 38px, skill labels beside their pills |
| Narrow card (< 32rem: the 760–1000px split, the mobile sheet) | Photo 72px above the status pill, name 30px, skill labels above their pills, figures still in one row with wrapping labels |
| A figure's count is 0 | That figure is not rendered; the others close up |
| No primary skill group | No tinted row, no "{area} first" meta |
| Photo fails to load | No photo slot; the text takes the full width |
| Long TR / FR labels | Buttons and Ask next pills wrap to the next line or truncate with an ellipsis (`ButtonLabel`); the full label stays the accessible name |

## Out of Scope

- What See AI projects, Contact and the Ask next buttons do: they render and are focusable but do nothing until Phase 27, which wires them to the chat (decided at spec time, the same as the header's Show everything and Contact in Phase 11). The Summary therefore stays a server component
- Citation scroll and the accent ring on `hero` and `stack` (Phase 27); the anchors are only placed here
- The wide two-column Summary in artifact-only view (D16, Phase 34) and reuse in Show everything (Phase 20)
- An accent part in the headline: the headline renders in plain ink (decided at spec time). The AI-first headline arrives with real content in Phase 31
- The design's "placeholder" badges and dashed placeholder tags; real content fills those fields

## Notes

- Scope: the Summary artifact, the two shared artifact parts it introduces, its helpers and copy. One spec: the helpers are small and only make sense with the view
- Depends on: Phase 04 (loader, `localize`, derived helpers), Phase 10 (kit `Button`, `ButtonLabel`, `buttonClasses`), Phases 13–14 (`views` in the canvas and sheet)
- Decided at spec time:
  - **Zero figures are hidden**, following theme.md § Empty content: a "0 certificates" figure reads as a gap, not a fact
  - **The projects figure counts every project**, as project-overview § F says ("counts of projects, areas, certificates"). The design's "featured projects" label is not used
  - **Core stack is compact** (primary in full, others three items plus `+N`), as drawn; Phase 17's Skills by area shows every item with the same `SkillRows`
  - **Anchors are `data-anchor`, not `id`**: the canvas and the open sheet can mount the same view at once, so ids would repeat. Phase 27 looks anchors up inside the visible panel
  - **Layout follows the card's width, not the viewport** (`@container` on each card, `--container-card`): the canvas is only about 420px wide at a 760px window, the same as the mobile sheet
- Constraints:
  - Every fact comes from `src/content/` through props (HC2); every label from `messages/` (HC11), in EN, TR and FR
  - Kit parts hold no copy; callers pass translated labels. Components follow the template, one per file, parts in `artifacts/summary/`, `@/` imports
  - Semantic tokens only; accent marks AI only (Primary focus row, the See AI projects marker); ink for the primary button
  - Nothing below 12px; buttons 44px on coarse pointers (kit sizes); focusable controls use `transition-[color,background-color]`
  - Headings: the canvas header owns the `h2`, so the name and section titles are `h3`
  - Dates and numbers through next-intl formatters; plurals through ICU, never string concatenation
- Verification:
  - `npm test`: `getSummaryFigures` (order, zero dropped, all zero) and `getCoreStack` (primary first, primary in full, limit and `hidden`, a group shorter than the limit, no primary group); the messages test passes with the new keys
  - `npm run lint` and `npm run build` pass
  - `/en`, `/tr`, `/fr` at 1280px: `summary.tsx` shows the hero with photo, About with location and languages, two figures (projects, areas), Core stack with the tinted AI row and `+N` pills, Ask next; text matches the locale
  - Window at 800px (narrow canvas) and `/dev/canvas` at 375px with the sheet open: the narrow layout, no horizontal scroll, long TR and FR labels wrap or truncate
  - Light and dark at both widths: card borders, accent-soft row, success pill and muted text read well
  - Keyboard: Tab reaches Download CV, See AI projects, Contact and every Ask next button with a visible ring; Download CV downloads `public/cv.pdf`
  - Screen reader names: `+N` pills read as "N more"; the photo is skipped
  - No console errors

- **Deviations recorded during implementation**
  - Spoken languages use `format.list(…, { type: 'conjunction' })`, not `unit`/`short`: Turkish unit lists have no commas ("Türkçe İngilizce Fransızca")
  - Added `--text-display-sm` (30px, line-height 1.06, −0.028em) in `globals.css` for the narrow hero name, so no arbitrary size is needed
  - `src/i18n/messages.test.ts`: the placeholder check now reads only real ICU arguments (even brace depth); it took plural branch words (`{project}`, `{proje}`) as placeholders and failed on TR and FR
  - `CoreStack` takes the `getCoreStack` rows from `Summary` instead of the raw skills, so `Summary` computes both helpers in one place
  - Fixed after completion: `SummaryPhoto` lives in `summary/summary-hero/` and `SummaryFigures` in `summary/summary-about/`, the subfolders of the one parent each serves (coding standards)

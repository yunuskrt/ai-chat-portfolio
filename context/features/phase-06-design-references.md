# Phase 06 — Design References (manual)

## Status

Completed

## Goals

The developer's input, and where it lives. Items marked **provided** are in commit `6ccac42`; the rest are answers given at `/feature start`. The AI never fills a gap with placeholders.

- **Claude Design screens** in `context/screenshots/claude-design/` (provided)
  - `desktop/`: D01–D16, each as `-light.png` and `-dark.png` (32 files)
  - `mobile/`: M01–M09, light and dark side by side in one `-light-dark.png` (9 files)
  - `specs/`: design tokens, component specs (light and dark) and the workspace and artifact source components, sliced (14 files)
- **`context/docs/design-handoff.md`**: layout rules, view toggles, breakpoints, answer sequence, accessibility, languages, build map and the differences from mockup v2 (provided)
- **`context/docs/design-tokens.css`**: palette for light and dark, the Tailwind v4 `@theme`, type scale, radii, breakpoints, motion, focus ring (provided; Phase 07 adapts it, this phase does not copy it into `src/`)
- **`context/screenshots/notes.md`**: precedence, what to keep, the conflicts table C1–C8 and the decisions still open (provided)
- **Answers** to § Decisions and § Conflicts (given at `/feature start`)

## Decisions

The open decisions this phase settles. The recommended option comes first.

- **D13 · Final palette and type** (needed by Phase 07)
  - **Adopt Claude Design (recommended, as `notes.md` proposes)**: paper/graphite neutrals, one ember accent (`#C2410C` / `#F26B3A`), Geist + Geist Mono, the type scale, radii, shadows and motion durations from `design-tokens.css`
  - Keep mockup v2 (ice/navy, pink, Space Grotesk + Inter + JetBrains Mono)
- **D02 · Motion** (needed by Phase 07)
  - **CSS only (recommended)**: everything the design moves (spinner, caret, shimmer, citation ring, sheet slide, toast) is a CSS keyframe or transition in `design-tokens.css`
  - `motion` library
- **D01 · UI kit** (needed by Phase 10). The design needs a popover (mobile settings), a menu (`…` below 1024px), a modal sheet, tabs, a combobox (slash menu) and a toast
  - **Base UI parts, as on the previous site (recommended)**: unstyled and accessible, so the tokens apply with nothing to undo
  - shadcn/ui
  - Bespoke only
- **D11 · Project visuals** (needed by Phase 16). The design gives every project card a visual slot: `[screenshot]` frames for the AI placeholders and a line illustration for Lineup (D04)
  - **Real screenshots (recommended)**: `public/projects/<project-id>.webp` with Phase 31 content; a project without one shows no visual
  - Generated artwork, like the Lineup illustration
  - None: text-only cards
- **D09 · Writing section with no posts** (needed by Phase 19). The design settles it as a hybrid, which `notes.md` lists under "Keep"
  - **Hide the Writing chip while there are no posts; `/blog` and Show everything show an empty state (recommended, the design's choice)**
  - Hide everything until posts exist
- **D12 · Disclosure line** (needed by Phase 23; optional here). The design places it under the composer on desktop and in the context bar on mobile, with the wording "Answers come from my own prewritten knowledge base, not a live model." Settle the placement now and leave the wording for Phase 23, or leave both for Phase 23

## Conflicts

Each row is decided by the developer. `notes.md` C1–C8 are carried over; C9–C11 came up while writing this spec.

| # | Topic | Design | Project spec | Proposed |
| --- | --- | --- | --- | --- |
| C1 | Locale URLs | EN at `/` | `/en` `/tr` `/fr`, `/` redirects (D03, Hard Constraint 12, built in Phase 05) | Keep the spec |
| C2 | Chat content files | `content/{locale}/answers.json` | One `chat.json` with localized fields (Phase 02 schema) | Keep the spec |
| C3 | Reply formatting | `**bold**` and `` `code` `` | Bold only | Adopt `code` |
| C4 | Chat-only / Artifact-only view toggle (D14–D16, `⌘\`, `⌘⇧\`, persisted in `localStorage`) | New feature | Not in the spec | Decide. If adopted: spec it and add a todo phase (it also adds a stored preference) |
| C5 | Assistant avatar | The handoff contradicts itself: the build map says profile photo, the differences table says initials in chrome | Initials | Decide |
| C6 | Citation click | Also opens the cited project's case study, labelled "#lineup · cited" | Scroll + highlight | Adopt |
| C7 | `/` shortcut | Focuses the composer from anywhere | Not in the spec | Adopt |
| C8 | Featured projects | 5, including 2 placeholder AI projects | From content | Content decides; no placeholder is copied |
| C9 | Contact reach | Below 1024px, Contact moves into the `…` menu; on mobile it sits in the settings popover (M09), so it takes two taps | Hard Constraint 5: CV and contact one tap away on every screen size | Decide: keep Contact as its own header button, rely on the Contact chip and `/contact`, or relax the constraint |
| C10 | Smallest text | `--text-2xs` is 11px (badges) | theme.md § Type: "nothing below 12px" | Decide: allow 11px for badges only, or raise it to 12px |
| C11 | Context bar | A bar under the header: "Knowledge base loaded" with area pills (desktop); the prewritten line (mobile) | Not in the spec | Adopt; it carries the D12 line on mobile |

## Verification

What the AI checks once the input is in place:

- Every file under `context/screenshots/claude-design/` opens as an image, has a kebab-case name and sits in `desktop/`, `mobile/` or `specs/`; every desktop screen has both a light and a dark file
- `notes.md` points only to files and folders that exist, and `design-handoff.md` and `design-tokens.css` are present
- theme.md § Scope keeps a single precedence list. Commit `6ccac42` added the new list but left the old "Design references" bullet, which still calls mockup v2 "the visual base" and puts screenshots above theme.md. The old bullet is removed once the developer confirms
- Each conflict C1–C11 and each decision is answered. The answers are written back only after the developer confirms them:
  - `context/todo.md` § Open Decisions: D01, D02, D09, D11, D13 (and D12 if settled) move to Settled
  - `context/project-overview.md`: the Tech Stack rows for UI components and Motion name the choice; § Features follows any adopted conflict (C3 § A, C6 § D, C7 § C, C9 § E and § G, C11 § A); Hard Constraint 5 changes only if C9 relaxes it
  - `context/theme.md` § Look: rewritten from `design-tokens.css` and the handoff if D13 adopts Claude Design (colour table, Geist type, 760px breakpoint, chat pane 40% with min 340px and max 600px, canvas content 760px, hero as a light card, header on desktop, between 760 and 1024px, and on mobile, motion values), and "provisional" is dropped. § Rules and § States follow any adopted conflict (C6 citation, C7 shortcut, C10 text size)
  - `context/coding-standards.md` § Validation: reply formatting includes `` `code` `` if C3 is adopted
  - `context/todo.md`: a new phase line for C4 only if it is adopted, placed where the developer chooses
- A short summary for Phase 07: palette, type, motion approach and kit, each with its source (tokens file, handoff, screenshot or decision)

## Notes

- Scope: developer input (already provided) and documentation updates only. No code, no CSS, nothing in `src/`. No branch is created for a manual phase; the doc updates are committed when the phase completes
- Depends on: none. Phase 07 needs D02 and D13; Phase 10 needs D01; Phase 16 needs D11; Phase 19 needs D09
- Precedence, as `notes.md` sets it: `notes.md` decisions > `project-overview.md` and `theme.md` (behaviour, data, routing) > Claude Design (the look) > mockup v2 and the wireframe. Where the design and the spec disagree, the spec wins unless the developer decides otherwise in § Conflicts
- The developer chose the folder layout `claude-design/{desktop,mobile,specs}/` instead of one folder per section; it stays as delivered
- French is not drawn in the design; it uses the same length budget as Turkish (screens `d12-…` and `m09-…`)
- Placeholder content in the screens (`[AI project 1]`, `[year]`, `[screenshot]`, counts like "5 projects") is never used; content comes from `src/content/`
- Out of scope: `src/app/globals.css`, tokens and fonts (Phase 07); installing the kit (Phase 10); project images (Phase 31); building the view toggle even if C4 is adopted (its own phase)

**Deviations recorded during implementation**

- C12 (language switch keeps the chat) and C13 (segmented theme toggle) added at `/feature start`, found in `specs/component-specs-light-01.png`; both decided with the rest
- C4's phase is numbered Phase 34 and placed after Phase 27, so Phases 28–33, which other docs cite by number, keep their numbers
- `coding-standards.md` also changed beyond § Validation: kit and motion choices, the view choice as a stored preference, the `/` shortcut
- Phase 31's todo line now includes the avatar (C5) and the project artwork (D11); Phase 10, 11, 16, 24 and 26 lines name the adopted choices
- D12 is only partly settled (placement); its row stays in Open Decisions with the wording left for Phase 23

**Phase 07 handoff**

- Palette: theme.md § Look colour table, from `design-tokens.css` (D13)
- Type: Geist + Geist Mono through `next/font`, `latin-ext`; scale in theme.md § Type; `--text-2xs` raised to 12px or dropped (C10)
- Motion: CSS only (D02); durations, easings and keyframes from `design-tokens.css`, with its reduced-motion block
- Theme mechanism: `data-theme` on `<html>` and `@custom-variant dark` as in `design-tokens.css`; the before-paint script is Phase 08
- Kit: Base UI parts (D01), installed in Phase 10

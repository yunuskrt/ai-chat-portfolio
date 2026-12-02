# Phase 16b — Project Artwork

## Status

Completed

## Goals

- **One inline SVG component per project** in `src/components/artifacts/projects/artwork/`, decorative line illustrations in the style of the Lineup card in `d04-answer-done-projects-citations-*` and `d15-artifact-view-only-projects-*` (D11). This spec draws the three featured projects:
  - **`LineupArt.tsx`**: a half pitch (outline, penalty box, centre circle), players as ink dots, one player in accent with a dashed accent ring (the guess)
  - **`WatchlistArt.tsx`**: a grid of poster outlines, one filled in accent as tonight's pick, with a small rating mark
  - **`DiplomaticArt.tsx`**: a globe outline with meridians, a few country nodes joined by lines, one node and its links in accent
- **Drawing rules**, shared by every piece: one `viewBox` size and stroke width as named constants in `artwork/shared.ts`; colours only through token classes (`stroke-line-strong` for structure, `fill-ink` for marks, `fill-accent` / `stroke-accent` for the single highlight), so each piece follows light, dark and the header toggle; `aria-hidden` and `focusable="false"`; `preserveAspectRatio="xMidYMid slice"` so the slot can change shape between wide and narrow cards; no text inside the drawing; no animation
- **Registry** `artwork/registry.ts`: `PROJECT_ARTWORK: Partial<Record<string, ComponentType>>` keyed by project id. `Projects` looks up each card's id and passes `<Art />` as the card's `artwork`; a project without an entry keeps no slot
- **`/dev/canvas`** shows the art through the real `Projects` view; no new dev route

## Out of Scope

- Artwork for the six non-featured projects: they keep no slot (theme.md § Layout: "a card without artwork shows no slot"). A drawing can be added later as one component and one registry line
- Photographs or screenshots of the projects; motion in the drawings

## Notes

- Scope: the D11 artwork for the featured projects and the lookup that places it. Depends on Phase 16a (the card slot)
- Decided at spec time: **inline SVG components keyed by project id** (developer's choice), drawn with theme tokens so the art follows the theme toggle, which an `<img>` file cannot. The art is decoration, not a portfolio fact, so it may live in components (HC2 covers facts and answers)
- Constraints: semantic tokens only, never hex; accent only for the one highlight per drawing (accent marks the agent, focus and AI, so it stays small); each file follows the component template
- Verification:
  - `npm run lint`, `npm run build`
  - `/dev/canvas`, `projects.tsx` at 1280px, an 800px window and 375px in the sheet: each featured card shows its art filling the slot without distortion; the non-featured cards have no slot
  - Light, dark and the header toggle switched while open: lines, dots and the accent highlight change with the theme and read on `bg-soft`
  - The art is skipped by the screen reader and by Tab

- **Deviations recorded during implementation**
  - Added `artwork/ArtFrame.tsx`, a shared `<svg>` wrapper (viewBox, slice, stroke width, `aria-hidden`, `focusable="false"`), so the three pieces repeat none of it
  - Safe area measured on the real slots (up to about 230×335 on wide cards, 512×176 on narrow ones): key marks stay inside x 80–240, y 45–195 of the 320×240 viewBox, noted in `shared.ts`. The Watchlist grid was shrunk to fit after its side posters were cropped
  - Two colour classes beyond the listed three: `stroke-muted` (dashed) for the Diplomatic links that don't touch the highlighted node, and `fill-on-accent` for the star on the picked poster, both theme tokens, kept in `shared.ts` as `ART_SOFT_LINE` and `ART_ON_HIGHLIGHT`
  - Two non-featured projects also got drawings at the developer's request: `SettingConfiguratorArt` (a settings panel, the active toggle in accent) and `EmployeeDashboardArt` (a bar chart with one accent bar over table rows). Out of Scope's "six non-featured projects keep no slot" now covers four: Birthday Tracker, World Cup Game API, Cloud Computing Project and portfolio v2
  - Added `artwork/registry.test.ts`: every registry key is a real project id and every featured project has a drawing, so a misspelled id fails the build instead of silently dropping a drawing

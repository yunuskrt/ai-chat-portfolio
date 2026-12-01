# Screenshot Notes

Developer's notes on the design references. Draft prepared from the Claude Design handoff; edit freely.

## What's here

| Folder | Contents |
| --- | --- |
| `claude-design/desktop/` | D01–D16, each split into `-light` and `-dark` |
| `claude-design/mobile/` | M01–M09, light and dark side by side in one image |
| `claude-design/specs/` | Design tokens, component specs (light and dark) and the two source components, sliced into readable parts |

Tokens: `context/docs/design-tokens.css`. Handoff rules: `context/docs/design-handoff.md`.

## Precedence

1. This file (decisions below)
2. `context/project-overview.md` and `context/theme.md` (behaviour, data model, routing)
3. Claude Design: `design-handoff.md`, `design-tokens.css`, these screenshots (the look)
4. Mockup v2 and the wireframe in `context/docs/` (superseded where they differ)

Placeholder content in the screens (counts, "[photo]", placeholder AI projects) is never copied; content comes from `src/content/`.

## Keep from the design

- Palette, Geist + Geist Mono, type scale, radii, shadows, motion durations: as in `design-tokens.css` (settles D13)
- Theme via `data-theme` on `<html>`, `dark:` custom variant, system default (matches D07)
- Answer sequence, timings and reduced-motion behaviour from the handoff
- Accessibility rules (contrast, focus ring, keyboard map, live region)
- Header: Show everything and Contact collapse into a `…` menu below 1024px; on mobile one 44px popover holds language and theme
- "Prewritten answers" line visible on every screen
- Writing chip hidden while there are no posts; `/blog` opens an empty state (settles D09)
- Empty canvas lists recent files to reopen

## Conflicts and new ideas — decide in Phase 06

| # | Topic | Design says | Project spec says | Proposed |
| --- | --- | --- | --- | --- |
| C1 | Locale URLs | EN at `/`, `/tr`, `/fr` | `/en` `/tr` `/fr`, `/` redirects (D03) | Keep the spec |
| C2 | Chat content files | `content/{locale}/answers.json` | One `chat.json` with localized fields | Keep the spec |
| C3 | Reply formatting | `**bold**` and `` `code` `` | Bold only | Adopt `code` too |
| C4 | Chat-only / Artifact-only view toggle (D14–D16, `⌘\`, `⌘⇧\`) | New feature | Not in spec | Decide; if adopted, add it to the spec and a todo phase |
| C5 | Assistant avatar | Build map: profile photo; differences table: initials in chrome | Initials | Decide |
| C6 | Citation click | Also opens the cited project's case study, labelled "cited" | Scroll + highlight | Adopt |
| C7 | `/` shortcut | Focuses the composer from anywhere | Not in spec | Adopt |
| C8 | Featured projects | 5 incl. 2 placeholder AI projects | From content | Content decides; placeholders only until Phase 31 |

## Still open after the design

- D01 UI kit, D02 motion (the design only needs CSS keyframes), D11 project visuals

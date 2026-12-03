# Screenshot Notes

Developer's notes on the design references. Drafted from the Claude Design handoff; decisions confirmed by the developer in Phase 06.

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

Placeholder content in the screens (counts, "[photo]", "[screenshot]", placeholder AI projects) is never copied; content comes from `src/content/`.

## Keep from the design

- Palette, Geist + Geist Mono, type scale, radii, shadows, motion durations: as in `design-tokens.css`, with the 12px text floor (C10)
- Theme via `data-theme` on `<html>`, `dark:` custom variant, system default (matches D07)
- Answer sequence, timings and reduced-motion behaviour from the handoff
- Accessibility rules (contrast, focus ring, keyboard map, live region)
- Header: Show everything and Contact collapse into a `…` menu from 760 to 1023px; on mobile one 44px settings button opens a popover with language, theme, Show everything and Contact (M09). *Fix — Settings Popover: a gear opens that popover at every width (chat top row on desktop), and language and theme left the desktop header*
- Context bar under the header and the "prewritten answers" line visible on every screen (C11, D12). *Phase 23: the line was removed (D12). Fix — Header Texts and Badges: the context bar was removed*
- Empty canvas lists recent files to reopen (screen `d11-all-tabs-closed`)

## Decisions

Settled in Phase 06; the same outcomes are recorded in `context/todo.md` § Settled.

| ID | Decision | Outcome |
| --- | --- | --- |
| D13 | Palette and type | Claude Design: `design-tokens.css` (paper/graphite neutrals, ember accent, Geist + Geist Mono), written into theme.md § Look |
| D02 | Motion | CSS only: the design's keyframes and transitions, each with a reduced-motion path |
| D01 | UI kit | Base UI parts, restyled to the tokens; chat stream, agent steps, canvas and sheet stay bespoke |
| D11 | Project visuals | Generated artwork: line illustrations in the style of the Lineup card (D04), one per project, decorative |
| D09 | Writing with no posts | **Superseded:** the developer removed Writing entirely (no blog, no posts, no `/blog`, no tab). Screen D10 (writing empty state) is not used |
| D12 | Disclosure line (placement only) | Under the composer on desktop, in the context bar on mobile. Wording stays open for Phase 23. *Phase 23: removed; no disclosure line anywhere* |

## Conflicts — decided in Phase 06

| # | Topic | Design says | Project spec says | Decided |
| --- | --- | --- | --- | --- |
| C1 | Locale URLs | EN at `/`, `/tr`, `/fr` | `/en` `/tr` `/fr`, `/` redirects (D03) | **Spec.** The design's switcher links point to `/en` `/tr` `/fr` |
| C2 | Chat content files | `content/{locale}/answers.json` | One `chat.json` with localized fields | **Spec** |
| C3 | Reply formatting | `**bold**` and `` `code` `` | Bold only | **Design.** Replies support `**bold**` and `` `code` `` |
| C4 | Chat-only / Artifact-only view toggle (D14–D16, `⌘\`, `⌘⇧\`) | New feature | Not in spec | **Adopted** as its own phase (Phase 34), built after Workspace Wiring (Phase 27). *Fix — Chat View Button: the two header buttons became one chat button in the chat pane (claude.ai style)* |
| C5 | Assistant avatar | Build map: profile photo; differences table: initials in chrome | Initials | **Profile photo** in the header and chat, initials only if the image fails. The developer will later replace it with an illustrated avatar of the photo (Phase 31) |
| C6 | Citation click | Also opens the cited project's case study, labelled "cited" | Scroll + highlight | **Spec.** Scroll + accent ring highlight only; no case-study expand, no "cited" label |
| C7 | `/` shortcut | Focuses the composer from anywhere | Not in spec | **Design.** `/` focuses the composer, except while typing in a field |
| C8 | Featured projects | 5 incl. 2 placeholder AI projects | From content | **Content decides.** No placeholder card is ever shown |
| C9 | Contact reach | `…` menu below 1024px; settings popover on mobile | Hard Constraint 5: one tap on every screen | **Design header kept.** The Contact suggestion chip and `/contact` are the one-tap path; Hard Constraint 5 reworded |
| C10 | Smallest text | `--text-2xs` 11px for badges | Nothing below 12px | **Spec.** 12px floor; Phase 07 raises `--text-2xs` to 12px or drops it |
| C11 | Context bar | "Knowledge base loaded" + area pills (desktop); the prewritten line (mobile) | Not in spec | **Adopted** (Phase 23: mobile shows "Knowledge base loaded" too). *Fix — Header Texts and Badges: removed at every width* |
| C12 | Language switch | Keeps the chat and the open artifact | Restarts the workspace in the new language | **Spec** |
| C13 | Theme toggle | Three segmented buttons: System · Light · Dark | One button cycling three states | **Design.** Segmented, `aria-pressed`; in the mobile popover on small screens. *Fix — Settings Popover: the Appearance row of the settings popover at every width* |

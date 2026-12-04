# Phase 30b — Empty Sections and No-JS Reading Path

## Status

Completed

## Goals

- **One rule for Everything groups**: new `getEverythingGroups(content)` in `src/lib/content/derived.ts` returns the shown groups in order: summary, skills, projects, experience, credentials, contact. An empty list drops its group
  - `src/components/artifacts/Everything.tsx` uses it in place of its inline filter and its own copy of `hasCredentials`
  - `src/lib/content/anchors.ts` builds the `everything` anchors from it, so the two can't drift
- **Empty cards inside artifacts**:
  - `src/components/artifacts/Experience.tsx` renders `SkillsByArea` only with skills and `WorkExperience` only with roles. Today both always render, so an empty list leaves an empty card whose anchor `anchors.ts` says doesn't exist
  - `src/components/artifacts/Summary.tsx` renders `CoreStack` only when skills exist (anchors list `stack` only then)
- **Tests**:
  - `derived.test.ts`: `getEverythingGroups` with everything present, then each list empty in turn
  - `anchors.test.ts`: the `everything` anchors equal the groups
  - `load.test.ts`: each artifact-level empty list removes its intents (so its chip, slash command and Ask next go too). Extend the existing tests rather than duplicating them
- **JS flag before paint**: `THEME_SCRIPT` in `src/lib/theme/preference.ts` also sets `data-js` on `<html>`. It stays one static constant with no content or user data, the only allowed inline script. `preference.test.ts` checks the attribute is set, including when storage throws
- **`no-js` variant** in `src/app/globals.css`: `@custom-variant no-js` matching `html:not([data-js])` and its descendants. With JS on, the script sets the attribute before first paint, so the no-JS layout never flashes
- **No-JS page**, using the `no-js:` variant only:
  - Shell (`src/app/[locale]/page.tsx`): `h-dvh overflow-hidden` becomes a normal scrolling page
  - Workspace (`Workspace.tsx`): the split row and the sheet are hidden. The Everything copy shows in a centred 760px column with the canvas padding (Tailwind's `[hidden]` rule is `!important`, so use the important modifier). The copy wrapper becomes a `<main>`: a hidden one is allowed next to the workspace's
  - Header (`Header.tsx`, `HeaderShortcuts`, `MoreMenu`, `SettingsPopover`): Show everything, Contact, `…` and the gear are hidden. Name and Download CV stay
  - Note above the sections: `workspace.noScript`, as plain text (muted, 15px), shown only without JS
  - Dead controls inside the copy are hidden:
    - `HeroActions` buttons, because they open artifacts
    - `EmailRow`'s Copy button (the `mailto:` link stays)
    - `PageNav`, because its `#group` links need the JS scroll (sections carry `data-anchor`, not `id`)
  - Case studies already use `<details>`, so they open without JS
- Theme without JS follows the OS through the existing `dark` variant; no change needed

## Content and copy

| Key | EN | TR | FR |
| --- | --- | --- | --- |
| `workspace.noScript` | The chat needs JavaScript. Everything in the portfolio is below. | Sohbet için JavaScript gerekiyor. Portfolyodaki her şey aşağıda. | Le chat nécessite JavaScript. Tout le portfolio se trouve ci-dessous. |

TR and FR are drafted here for review.

## Out of Scope

- 404 and error pages (Phase 30a)
- Section `id`s for hash jumps without JS: the same Everything element renders in the canvas and in the copy, so ids would repeat
- Hash URLs (`/en#projects`) opening a section without JS
- Any change for crawlers. The copy is already in the server HTML (Phase 28b)

## Notes

- Scope: theme.md § Empty content ("a section whose list is empty is hidden with its chip, its slash command, its tab and its place in Show everything"), plus a reading path for visitors without JavaScript (Hard Constraint 4)
- Already done:
  - `getAvailableArtifacts` drops empty artifacts; `resolveChat` drops their intents, which removes chips, slash commands and Ask next
  - The hash ignores unavailable artifacts; Everything skips empty sections; zero figures are hidden
  - Credentials and Contact guard their inner lists; `StackPills`, highlights and project links render nothing when empty
- Depends on: none; independent of 30a
- Constraints:
  - Hard Constraint 4: everything reachable without chatting, including with JS off
  - Hard Constraint 5: CV in the header with JS off
  - Hard Constraint 6: no horizontal scroll at 360px
  - Hard Constraint 11: the note in EN, TR, FR
  - Hard Constraint 13: light and dark
  - coding-standards § Security: `dangerouslySetInnerHTML` only for JSON-LD and `THEME_SCRIPT`; no new inline script or style
  - coding-standards § Content Layer: derived rules live in `src/lib/content/` and are unit tested
- **Deviations recorded during implementation**
  - The group list moved, approved by the developer: `EVERYTHING_GROUPS` and `EverythingGroup` moved from `src/components/artifacts/everything/shared.ts` into `src/lib/content/derived.ts`, since `src/lib/` never imports from components. Its two tests (order, nav label per locale) moved into `derived.test.ts`, `Everything.tsx`, `PageNav.tsx` and `anchors.test.ts` import from lib, and the emptied `shared.ts` and `shared.test.ts` were deleted
  - The Everything copy is hidden with the `hidden` utility class instead of the `hidden` attribute. Tailwind v4's preflight sets `[hidden] { display: none !important }` in the `base` layer, and for `!important` declarations the earlier layer wins, so no `no-js:block!` utility could override it. Crawlers and screen readers treat both the same (`display: none`). The wrapper is `hidden … no-js:flex` with `@container/column`, so the artifacts' container queries still apply
  - Where a `no-js:` rule competes with another display or height rule on the same element (`@header:flex`, `h-dvh`, `flex`), it uses the important modifier (`no-js:hidden!`, `no-js:h-auto!`), so the result doesn't depend on variant order
  - Empty-card guards in `Experience` and `Summary` are defensive: the schema already requires at least one skill, role, project and education entry, so only `certificates` and spoken languages can be empty today. They stay, matching `anchors.ts` and theme.md § Empty content. The browser check emptied `certificates` (a temporary local edit, restored): Credentials showed education and languages, with no empty card and no certificates figure
  - Added in review: `useAppliedTheme` (run by `ThemeScript` on every `<html>` mount) also sets `data-js`. The 30a 404 page arrives as an error shell and is drawn by React on the client, where the inline script never runs. Going "Back to the portfolio" from it then rendered the workspace with the no-JS layout (no composer, no header shortcuts) while JavaScript was on. With JavaScript off the effect never runs, so the no-JS page is unchanged. Checked: 404 → back, a language switch, and JS off
  - Added in `/feature test`: `anchors.test.ts` checks the `everything` anchors equal `getEverythingGroups` for four content shapes; `load.test.ts` empties projects, experience and credentials in turn and checks the intent, its chip, its slash command and its Ask next entry all go
  - With JavaScript off, buttons fade from the browser's default link style to their real colours once on load (160ms, the buttons' own `transition-[color,background-color]`). Cosmetic and only without JavaScript; left as is rather than changing the shared button transitions
- Verification:
  - `npm test`: groups, anchors, intent filtering and the script attribute; `npm run lint`; `npm run build`
  - Empty lists, in a local run only (never committed): empty `skills`, then `experience`, then `certificates` and `education`. Each time no empty card, no chip or slash for an artifact that fully disappears, and no Everything entry
  - JS off (DevTools → Settings → Debugger → Disable JavaScript), `/en` and `/tr` at 375px and 1280px, OS light and dark:
    - Header shows the name and CV only, then the note, then every section
    - The page scrolls; no control does nothing; case studies open; mailto and the CV work
  - JS on: the workspace looks and behaves exactly as before, with no flash of the no-JS layout on load (throttled network, hard reload)

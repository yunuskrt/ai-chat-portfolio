# E07 — Site Icon

## Status

Completed

## Goals

The site gets its own icon in browser tabs, bookmarks and on phone home screens, in place of the `create-next-app` default.

1. **Preview, then choose.** Draw both options from § Design and show them in one image at 16, 32 and 180px, on a light and a dark browser tab. The developer picks one before any file in `src/app/` changes.
2. **`src/app/icon.svg`**: the chosen mark, drawn as shapes with no `<text>` and no font. If option A wins, a `prefers-color-scheme: dark` rule inside the file swaps its colours.
3. **`src/app/favicon.ico`**: replaced with the same mark at 16, 32 and 48px, in the light-tab colours. It serves browsers that can't use the SVG.
4. **`src/app/apple-icon.png`**: 180 × 180, a full square with no transparency and no rounded corners, as iOS rounds them itself. The mark is a little smaller, so the rounding never touches it.
5. **Docs**: one **Site icon** bullet in `context/theme.md` § Look, Layout, next to the avatar, describing the chosen mark.

## Design

Both options use the same drawing on a 32 × 32 grid: a bold "Y" with a short vertical typing cursor to its right, like the caret that blinks while the assistant answers. The pair is centred as one shape. The cursor is at least 3 units wide, so it is still visible at 16px.

| Option              | Tab   | Tile              | "Y"       | Cursor    |
| ------------------- | ----- | ----------------- | --------- | --------- |
| **A** (recommended) | Light | Ink `#1B1A18`     | `#F6F5F2` | `#F26B3A` |
|                     | Dark  | Light `#ECEBE6`   | `#1B1A18` | `#C2410C` |
| **B**               | Both  | Ember `#C2410C`   | `#FFFFFF` | `#1B1A18` |

- **A** follows the site's rule that ink fills and ember is a small accent.
- **B** stands out more in a row of tabs, but uses ember as a large fill, which the site avoids.
- All colours are existing tokens (`context/theme.md` § Colour). An icon file can't read CSS variables, so the values are written into the SVG.

## Open Questions

- **Which option, A or B?** Settled by the developer from the preview in goal 1: **A** (2026-12-31).

## Out of Scope

- A web app manifest, install prompt or maskable icons
- An animated or status icon (for example a blinking cursor while an answer runs)
- The assistant avatar, the header photo and the Open Graph card

## Notes

- Scope: three static files and one doc line. No visible text, so nothing to translate.
- Depends on: none.
- Constraints:
  - Static files, not a generated `icon.tsx`: the mark never changes, and a generated icon's URL has no file extension, so the language redirect in `src/proxy.ts` would catch it. Paths with a dot are already skipped.
  - Next.js adds the `<link>` tags from the file names, so `buildMetadata` gets no `icons` field.
  - The dark swap follows the browser or system, not the site's Appearance setting. That is right for a tab, as the tab bar doesn't follow the site either.
  - No new dependency: the PNG and ICO are exported once with `sharp`, which Next.js already installs. The export script is not kept in the repo.
- Verification:
  - `npm run lint`, `npm test` and `npm run build` pass
  - In the production build, `/en`, `/tr`, `/fr` and the 404 page link all three icons, and `/favicon.ico`, `/icon.svg` and `/apple-icon.png` answer 200 with the right content type, with no language redirect
  - `favicon.ico` holds 16, 32 and 48px; `apple-icon.png` is 180 × 180 and opaque
  - The mark is readable at 16px on a light and a dark tab. For option A, the SVG changes colour with the emulated system theme
  - The developer checks the real tab in Chrome and Safari, as a browser test can't see the tab bar. Browsers cache icons, so use a private window
  - The iPhone home screen is checked in Phase 33, on the live site
- **Deviations recorded during implementation:**
  - None from the goals. The final drawing: "Y" with a 4-unit stem, cursor 4 × 20 units and a little taller than the letter so it doesn't read as an "I", tile radius 7. The Apple icon shows the mark at 80%
  - The 404 page's icon links, like its title, are added in the browser, so its raw HTML doesn't show them; the page has all three once loaded

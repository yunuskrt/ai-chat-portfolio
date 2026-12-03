# Fix — Chat-Only Start and Assistant Avatar

## Status

Completed

## Goals

### 1. Every visit starts chat only

- **Default view is chat only**: `DEFAULT_VIEW` in `src/lib/layout/view.ts` becomes `'chat'`. The server and the first client render show the chat alone (the centred 760px column), on every visit and after every language switch (the workspace restarts)
- **The view is no longer remembered**. Its persistence goes:
  - In `src/hooks/use-split.ts`: `readStored`, `storeView`'s `localStorage` writes, and the pre-paint attribute effect. The view becomes plain state in the hook, so a workspace restart (`ResetOnNavigate`) resets it
  - In `src/lib/layout/view.ts`: `VIEW_STORAGE_KEY`, `VIEW_ATTRIBUTE`, `VIEW_SCRIPT` and `parseView`, along with their tests in `view.test.ts`
  - `src/components/workspace/ViewScript.tsx` and its use in `src/app/[locale]/layout.tsx`
  - The pre-paint classes in `SplitLayout.tsx` (`in-data-[view=…]`, `CANVAS_PRE_PAINT`)
- **Opening the artifacts works as today**:
  - Hide chat in the chat top row switches to artifact only
  - An explicit open shows the canvas beside the chat: an artifact card, "Open in artifact view", a citation, a header shortcut or a hash such as `/en#projects`
  - Dragging the divider and `⌘⇧\` work as before
  - Resizing, the 40/60 start and the view motion are unchanged

### 2. No tab opens on load

- **The canvas starts empty**: `INITIAL_CANVAS` in `src/lib/chat/tabs.ts` becomes `tabs: []`, `active: null`, `seen: []`
- **The intro is unchanged**: it keeps its Summary card (`INTRO_ARTIFACT` stays its artifact in `answers.ts`)
- **Summary opens on request only**: from the intro card, a chip or `/summary`. Nothing is open yet, so the intro card shows "Open", not "Showing". In the chat-only view it keeps its short Summary preview (Phase 34c)
- **Empty canvas**: if the visitor opens the artifact view with nothing opened, `CanvasEmpty` shows its empty state with no "files you have seen" list. Check it reads well with an empty `seen`
- **Tests follow**:
  - The `INITIAL_CANVAS` expectation in `tabs.test.ts`, and any test there that relied on the starting `summary` tab
  - `answers.test.ts` (`INITIAL_CANVAS.active` is no longer `INTRO_ARTIFACT`)

### 3. Assistant avatar

- **A cleaned-up asset**: `public/assistant.jpeg` (1024px) has a grey-white checkerboard drawn into the pixels, so a one-off script processes it with `sharp` (already installed with Next.js):
  - Crop to head and shoulders
  - Remove the drawn checkerboard by flood-filling the light background from the edges. The illustration's dark outline stops the fill
  - Save a transparent `public/assistant-avatar.png` at 4× the display size (about 112px)
  - The script runs once and is not kept in the repo; only the PNG is committed. `public/assistant.jpeg` stays as the developer's source file (not deleted)
- **From content, not a component**: `chatSchema` in `src/lib/content/schemas.ts` gains `avatar` (a public path). `src/content/chat.json` sets it to `/assistant-avatar.png`, the loader passes it through, and both `src/app/[locale]/page.tsx` and `src/app/dev/canvas/page.tsx` give the assistant `photo: chat.avatar` in place of `profile.photo`
- **Looks right in both themes**: assistant messages show the avatar in a circle (`rounded-full`) on `bg-accent-soft` with a 1px `line` ring. The accent tint marks the AI, and its light and dark values keep the dark hoodie and the outline readable. The size stays 26px (theme.md). `Avatar.tsx` gets this look for `size="chat"`; the header avatar is unchanged
- **Fallback unchanged**: initials if the image fails
- **Header and Summary keep the profile photo** (`profile.photo`)

### 4. Docs follow

- `context/project-overview.md`:
  - User Flow: load shows the intro in chat only, with no artifact open
  - § A: no Summary opens on load
  - § K: chat only on every visit, not remembered
  - § L: the width line, "the view is" goes
  - Session state: nothing stored but the language cookie and theme
  - The chat schema gains `avatar`
- `context/theme.md`:
  - § Layout Desktop and Avatar: the assistant avatar is an illustration in an accent-soft circle
  - § States: Initial load is chat only with an empty canvas; View toggle is not remembered
- `context/coding-standards.md`:
  - § State: nothing persisted but the language cookie and theme
  - § Security: `VIEW_SCRIPT` leaves the list of pre-paint scripts

## Notes

- Why: the developer wants the first screen to be just the conversation. The artifacts open when asked for. The assistant gets its own illustrated avatar instead of the profile photo
- Decisions (asked before writing):
  - Chat only on every visit, and the view is no longer remembered
  - No tab on load
  - The developer's image is cleaned up here (checkerboard removed, cropped) rather than re-exported
  - The new avatar is for chat messages only
- Out of scope: mobile layout (the chat already fills the screen, and the sheet is unchanged), the header avatar, the Summary hero photo, the theme preference and the language cookie
- Completed specs (Phases 27, 34a and 35) keep their remembered-view and Summary-on-load descriptions. This fix records the change
- Constraints:
  - Content facts and asset paths come from `src/content/`, and the schema, content and readers change together
  - Hard Constraint 4: everything is still reachable without chatting, through header shortcuts, hashes and Show everything
  - Hard Constraint 13: no theme flash
  - No layout flash: the server render must already be chat only, now that no script fixes it before paint
  - Semantic tokens only, with no raw colours on the avatar
- Verification:
  - `npm test` (tabs, answers, view, schemas, message parity), `npm run lint`, `npm run build`
  - At 1280px:
    - A fresh load and a reload after opening the artifacts both start chat only, with no `summary.tsx` tab and no layout flash
    - Hide chat goes to artifact only, showing the empty canvas
    - The intro card, "Open in artifact view" and `/en#projects` open the canvas beside the chat
    - Switching language restarts chat only
  - The avatar at 26px in light and dark: no checkerboard, readable face, circle and ring visible
  - At 375px: the chat and sheet behave as before, and the intro card opens the Summary sheet
- **Deviations recorded during implementation**:
  - Empty canvas copy (added): with nothing seen, the old sentence ended in "…or reopen one you have seen:" and no list. A new `workspace.canvas.empty.bodyFirst` key in EN, TR and FR ("Ask something in the chat to open the first one") shows instead, and the empty list wrapper is skipped. The TR and FR strings are drafts for review
  - In `use-split.ts`, `storeView` became `changeView`: it no longer stores anything. A `viewRef` mirrors the state, so the existing callbacks stay stable
  - A small test pins `DEFAULT_VIEW` to `'chat'` in `view.test.ts`. The tab-rule tests in `tabs.test.ts` start from a local `SUMMARY_OPEN` fixture instead of `INITIAL_CANVAS`. The reducer tests that need an open tab open it first
  - Avatar crop: a 560px square from (232, 105) of the 1024px source, scaled to a 112px transparent PNG (21 KB). The background was removed by flood fill of neutral pixels lighter than 180, starting from the edges
  - Both pages now read the chat once into a `chat` constant, used for the workspace and the avatar
  - The source `public/assistant.jpeg` was deleted at the developer's request during review. It was unused, and anything in `public/` is served. Only `public/assistant-avatar.png` remains

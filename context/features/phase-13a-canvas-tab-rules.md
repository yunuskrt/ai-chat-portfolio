# Phase 13a — Canvas Tab Rules

## Status

Completed

## Goals

- **`src/lib/chat/artifacts.ts`**: `ARTIFACT_FILES: Record<ArtifactId, string>`, mapping each artifact to the file name shown on tabs and cards (`summary.tsx`, `projects.tsx`, `experience.tsx`, `credentials.tsx`, `writing.md`, `contact.tsx`, `everything.tsx`). File names are identifiers and are never translated. `ArtifactId` comes from `src/lib/content/schemas.ts`
- **`src/lib/chat/tabs.ts`**: pure functions over one canvas state, with no React and no DOM:

  ```ts
  GENERATING_TAB = 'generating'
  ActiveTab   = ArtifactId | typeof GENERATING_TAB
  CanvasState = { tabs: ArtifactId[]; active: ActiveTab | null;
                  generating: ArtifactId | null; seen: ArtifactId[] }
  ```

  - `openTab(state, id)`: appends `id` if it is not open yet, then makes it active. An open tab is never duplicated. Adds `id` to `seen` once, in first-seen order
  - `activateTab(state, tab)`: activates an open artifact tab, or `GENERATING_TAB` while `generating` is set. Anything else is a no-op
  - `closeTab(state, id)`: removes the tab. If it was active, the **last tab** becomes active: the generating tab if one is running (it sits last), otherwise the last artifact tab, otherwise `null`. Closing an inactive tab keeps the active one. `seen` is unchanged
  - `startGenerating(state, id)`: sets `generating = id` and activates the generating tab
  - `finishGenerating(state)`: clears `generating` and opens its artifact at the end, or keeps it where it is if already open. The artifact becomes active **only if the generating tab was active**; if the user switched to another tab meanwhile, that tab stays active. The artifact joins `seen`
  - `INITIAL_CANVAS`: the desktop start state, `summary` open, active and seen (theme.md § Initial load)
- **`src/lib/chat/tabs.test.ts`**: covers every rule above, including:
  - open new and open existing
  - `seen` dedupe and order
  - closing the active tab, an inactive tab, the last tab, and the active tab while generating
  - activating a missing tab
  - finishing while the generating tab is active, after switching away, and for an artifact already open
- **`context/project-overview.md` § Session state**: `Workspace` gains `generating: ArtifactId | null` and `seen: ArtifactId[]`, and `activeTab` becomes `ArtifactId | 'generating' | null`, so Phase 21 builds the reducer on the same shape

## Out of Scope

- Any component, hook or route (Phase 13b)
- The workspace reducer, messages, the busy flag and the sheet (Phase 21); `tabs.ts` is what the reducer will call for its tab actions
- Hiding Writing while there are no posts (D09, Phase 19): these rules accept any `ArtifactId`, and callers never open `writing` when it is hidden

## Notes

- Scope: the tab rules as pure, tested TypeScript; nothing visible changes
- Depends on: Phase 02 (`ArtifactId`)
- Decided at spec time: **tab rules live in `src/lib/chat/tabs.ts` now and the Phase 21 reducer reuses them**, rather than as component state that would be rewritten later
- Decided at spec time: **other tabs stay switchable while generating.** That is why `active` can be the generating tab and why `finishGenerating` respects a tab the user picked meanwhile. The generating tab has no close button, so `closeTab` never targets it
- Constraints:
  - `src/lib/chat/` is pure: no React, no DOM, no timers (coding-standards § Boundaries); functions return new state and never mutate
  - Unions over flags; `ActiveTab` is switched exhaustively where it is read
  - Named constants (`GENERATING_TAB`, `ARTIFACT_FILES`, `INITIAL_CANVAS`); `@/` imports
- Verification: `npm test` (new `tabs.test.ts`), `npm run lint`, `npm run build` pass

**Deviations recorded during implementation**

- `closeTab` on a tab that is not open is a no-op returning the same state, like `activateTab` (the spec only named the latter)
- `startGenerating` while one is already running replaces the generating artifact; nothing calls it that way yet (the busy lock prevents it)
- `tabs.test.ts` also checks that `ARTIFACT_FILES` names are unique, that `INITIAL_CANVAS` matches theme.md, that `openTab` does not mutate its input, plus closing beside a selected generating tab and `startGenerating` on an open or running target: 22 tests
- `project-overview.md` § Session state also notes, in one line under the block, that the reducer calls `src/lib/chat/tabs.ts` for tab actions

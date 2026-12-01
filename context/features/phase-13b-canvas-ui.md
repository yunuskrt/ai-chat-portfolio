# Phase 13b — Canvas UI

## Status

Not Started

## Goals

- **`src/hooks/use-canvas-tabs.ts`**: holds a `CanvasState` (starting from `INITIAL_CANVAS`) and exposes `open`, `activate`, `close`, `startGenerating` and `finishGenerating` built on `src/lib/chat/tabs.ts`. It is a stand-in until `useCopilot` takes over in Phases 21 and 27
- **`src/components/workspace/Workspace.tsx`** (client): the first client workspace. It takes `chat` and `views` (`Partial<Record<ArtifactId, ReactNode>>`, server-rendered artifacts) from the page, runs `useCanvasTabs` and renders `SplitLayout` with the chat slot and `Canvas`. `src/app/[locale]/page.tsx` renders `<Workspace>` instead of `SplitLayout`, with `views={{}}`; artifacts arrive in Phases 15–20
- **`src/components/workspace/Canvas.tsx`**: controlled. It takes the state, `views` and callbacks, and renders `CanvasPane` with the tab strip and header on top and the active view, the skeleton or the empty state in the scroll region. Switching tabs scrolls the body back to the top
- **`CanvasPane`** gains an optional `top` slot rendered above the scroll region and accepts a `ref` to that region (React 19 ref prop). Its padded 760px column is unchanged
- **Parts in `src/components/workspace/canvas/`** (one component per file, shared classes in `canvas/styles.ts` if they share any):
  - **`CanvasTabs.tsx`**: the tab strip, `bg-soft` with a 1px bottom line. Each tab shows its file name in Geist Mono at 13px, radius 10 at the top
    - Active tab: `bg-pane`, joined to the header, an ink dot before the name
    - Inactive tab: muted text, ink on hover
    - Artifact tabs have a close `×`
    - The generating tab sits last: a spinner (`animate-step-spin`) and "generating…" in accent text, no close
    - Strip height follows `d01` (record the value)
  - **`CanvasHeader.tsx`**: `bg-pane` with a 1px bottom line
    - Artifact header: the translated title (18px, semibold), the file name in mono and muted, then a secondary **Show everything** button on the right that opens `everything.tsx`. The button is hidden while `everything` is the active tab
    - Generating header: "Building {file}" and an accent "streaming" label on the right. The `rank → render` step trail is Phase 25
  - **`GeneratingSkeleton.tsx`**: a short title bar and three card skeletons (visual slot, four lines, three pills), as in `d02`, using `animate-shimmer`. It is `aria-hidden`, and the panel carries `aria-busy="true"`
  - **`CanvasEmpty.tsx`** (shown when no tab and nothing generating; no strip, no header, as in `d11`), left-aligned:
    - a 40px icon tile (lucide `File`)
    - "No artifact open" at 20px
    - the muted body line
    - one mono secondary button per `seen` file, in first-seen order, which reopens it
- **Keyboard and ARIA** (design-handoff § Accessibility):
  - The strip is a `tablist` with an accessible name. Each tab is a `role="tab"` button with `aria-selected` and `aria-controls`, and the body is the `tabpanel`
  - Roving `tabIndex`: ← → move and activate, Home and End too
  - **Delete** (and Backspace) closes the focused artifact tab (`aria-keyshortcuts="Delete"`)
  - Close `×` buttons are siblings of the tab, not inside it, with `tabIndex={-1}` and an accessible name "Close {file}"
  - After a close, focus goes to the new active tab, or to the first reopen button when none is left
- **`src/app/dev/canvas/page.tsx`** (dev only, English): a framed canvas at split height with controls:
  - open each artifact
  - start generating `projects`, then finish
  - close all
  - filler views of different lengths, for tab switching and scroll reset
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. These are drafts to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `workspace.artifacts.summary` | Executive summary | Yönetici özeti | Synthèse |
  | `workspace.artifacts.projects` | Featured projects | Öne çıkan projeler | Projets phares |
  | `workspace.artifacts.experience` | Experience and skills | Deneyim ve yetenekler | Expérience et compétences |
  | `workspace.artifacts.credentials` | Certificates and education | Sertifikalar ve eğitim | Certificats et formation |
  | `workspace.artifacts.writing` | Writing | Yazılar | Articles |
  | `workspace.artifacts.contact` | Contact | İletişim | Contact |
  | `workspace.artifacts.everything` | Everything | Her şey | Tout |
  | `workspace.canvas.tabs` (tablist name) | Open files | Açık dosyalar | Fichiers ouverts |
  | `workspace.canvas.close` | Close {file} | {file} dosyasını kapat | Fermer {file} |
  | `workspace.canvas.generating` | generating… | oluşturuluyor… | génération… |
  | `workspace.canvas.building` | Building {file} | {file} hazırlanıyor | Création de {file} |
  | `workspace.canvas.streaming` | streaming | yazılıyor | en cours |
  | `workspace.canvas.empty.title` | No artifact open | Açık artifact yok | Aucun artefact ouvert |
  | `workspace.canvas.empty.body` | Answers open here as files. Ask something on the left, or reopen one you have seen: | Yanıtlar burada dosya olarak açılır. Soldan bir şey sor ya da gördüğün bir dosyayı yeniden aç: | Les réponses s'ouvrent ici sous forme de fichiers. Posez une question à gauche ou rouvrez un fichier déjà vu : |

  The Show everything button reuses `workspace.header.showEverything`

## States

| State | Strip | Header | Body |
| --- | --- | --- | --- |
| Artifact active | open tabs, active one joined to the header | title · file · Show everything (not on `everything`) | that artifact's view (empty until Phases 15–20) |
| Generating, selected | tabs + generating tab (selected) | Building {file} · streaming | skeleton, `aria-busy` |
| Generating, user switched away | generating tab still last, not selected | the chosen artifact's header | the chosen artifact |
| Generation finishes | generating tab replaced by the artifact | that artifact, if the generating tab was selected | that artifact, if the generating tab was selected |
| No tabs, nothing generating | hidden | hidden | empty state with reopen buttons |

## Out of Scope

- Artifact content (Phases 15–20); the bottom sheet (Phase 14)
- Starting a generation from a real answer, and the step trail in the generating header (Phases 25 and 27)
- Wiring the page header's Show everything and Contact to the canvas (Phase 27); only the canvas header's own button works here
- Citation scroll and highlight (Phase 27); the view toggle (Phase 34)

## Notes

- Scope: the desktop canvas (tabs, header, skeleton, empty state) driven by the 13a rules, plus a dev route to exercise every state
- Depends on: Phase 13a (`tabs.ts`, `ARTIFACT_FILES`), Phase 12 (`SplitLayout`, `CanvasPane`), Phase 10 (kit `Button`)
- Decided at spec time: the canvas is bespoke (D01), not the kit's Tabs; a dev route `/dev/canvas` verifies the generating and per-artifact states before the chat exists
- Decided at spec time: other tabs stay switchable while generating (13a)
- `'use client'` only where hooks or events need it (`Workspace`, `Canvas` and the parts with handlers); a part with plain markup drops it (coding-standards § React)
- References:
  - screens `d01-initial-load-*` (tab strip, active tab, header with Show everything)
  - `d02-answer-running-steps-*` (generating tab, Building header, skeleton)
  - `d11-all-tabs-closed-*` (empty state)
  - theme.md § States: Answer running, Canvas tabs
- Constraints:
  - Titles translated, file names never (project-overview § F); every visible and accessible label in EN, TR and FR (Hard Constraint 11)
  - Tokens only; accent only for agent activity (generating label, spinner, streaming), ink dot for the active tab
  - Focus ring on tabs, close buttons and reopen buttons; `transition-[color,background-color]`; 44px targets on coarse pointers
  - Reduced motion: no spinner turn and no shimmer; the skeleton is static (D02)
  - Long Turkish and French titles truncate with an ellipsis, and the full title stays readable
  - The tab strip scrolls sideways inside itself if tabs overflow; never the page
- Verification:
  - `npm test`, `npm run lint`, `npm run build` pass
  - `/dev/canvas` at 1280px, light and dark:
    - open each artifact: no duplicate tab, existing tabs activate
    - closing the active tab activates the last one; closing an inactive tab keeps the active one
    - start generating: the generating tab is last and selected, with the Building header and skeleton
    - switch to another tab while generating, then finish: the artifact tab appears and the chosen tab stays
    - finish while selected: the artifact replaces the skeleton
    - close all: the empty state lists seen files in order, and each reopens its tab
    - switching tabs resets the body scroll
  - Keyboard: Tab into the strip, ← → Home End move and activate, Delete closes, focus lands on the next tab or the first reopen button; Show everything opens `everything.tsx` and its button hides
  - Reduced motion: spinner and shimmer stop
  - Real page `/en`, `/tr`, `/fr` at 1280px: `summary.tsx` open with the translated title; Show everything opens `everything.tsx`; closing both shows the empty state in that language; long titles truncate
  - 760px: strip, header and empty state fit the 420px canvas without overflow; 375px: the canvas stays hidden

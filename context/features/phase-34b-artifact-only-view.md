# Phase 34b — Artifact-Only View

## Status

Completed

## Goals

- **Wide column only in artifact-only view** (decided at spec time): when `viewOf(split) === 'artifact'`, the `CanvasPane` content column widens from `max-w-reading` (760px) to a new `--container-canvas-wide` token (1120px, `70rem`). In the split, however wide the canvas is dragged, it stays at 760px
  - `CanvasPane` takes an `isWide` prop from `Canvas`, which gets it from `Workspace`. The width change follows Phase 34a's pane motion; reduced motion swaps it at once
- **Two-column reflow by container query**, so the server-rendered artifacts need no props:
  - The content column becomes a named container (`@container/column`). A new `--container-two-col` breakpoint (`56rem`, 896px) sits above 760px, so the reflow only happens in the wide column. All the classes below use that query
  - **Summary** (D16): the hero name grows to a new `--text-hero-wide` token (48px, `3rem`, with the hero's 1.06 line height and −0.028em tracking), and the photo to 168px. About and Core stack sit side by side in two equal columns. Ask next stays full width below
  - **Projects** (D15): the cards sit in a two-column grid. The order is unchanged (`sortProjects`, featured first), and a content-driven rule decides which cards span:
    - Featured AI projects pair up first
    - The first featured non-AI project spans both columns as a horizontal feature (artwork left, `ProjectCard`'s existing `@card` row layout)
    - The rest pair up. An odd card left at the end of a group spans both columns
    - "More projects" (non-featured) follows the same pairing under its heading
    - Paired cards stack vertically (artwork on top), as in D15, even though a ~550px card would otherwise pass the `@card` breakpoint. Done with a class or a prop on `ProjectCard`, decided while building and recorded
  - **Credentials** (handoff): Certificates and Education side by side; Spoken languages full width below. A hidden section leaves the other full width
  - **Experience, Contact, Everything:** widen to 1120px with no new arrangement beyond what their own `@card` queries do. Everything reuses the Summary, Projects and Credentials parts, so they reflow inside it too. Check that it reads well and record what you see
  - Nothing changes in the split or on mobile: there the column never reaches `--container-two-col`
- **`src/components/workspace/canvas/FloatingComposer.tsx`** (client), shown only in artifact-only view, from `@split:` up:
  - A bar over the bottom of the canvas body, centred, at most a new `--container-floating` token wide (660px, `41.25rem`). It is a `card` surface with the `line` border, a 16px radius and `shadow-2`, and the canvas scroll body gets enough bottom padding that the last card can scroll clear of it
  - Left: a "Chat" button (`MessageSquare` and a label) that turns the chat back on (`setView('both')`). Then the input with its own placeholder, then the accent send button
  - It submits through the same `planSubmit` / `askForIntent` path as `Composer`. Typing `/` opens the slash menu above the bar. Chips are not shown. The composer logic it shares with `Composer` moves into a hook (`src/hooks/use-composer.ts`, or a smaller split if that reads better) rather than being copied
  - **Sending** turns the chat back on at its last open share, then asks, so the answer runs in the visible chat (the handoff: "sending from it reopens chat view with the answer"). `/cv` downloads without reopening anything, as in the main composer
  - **Busy:** while an answer runs, the input, send and slash menu are disabled and look it, as in the main composer
  - **`/` shortcut** (decided at spec time): in artifact-only view, `/` outside a text field focuses the floating input, and the chat stays hidden. This replaces Phase 35's reopen-on-`/` for this view only. `useSlashShortcut` gets the floating input's ref while artifact-only is on, and the main composer's ref otherwise
  - Mounted with the canvas, so it is never in the DOM below 760px or in the other views
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. These are drafts to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `chat.floating.label` | Ask a follow-up | Bir soru daha sor | Poser une autre question |
  | `chat.floating.placeholder` | Ask a follow-up — the chat reopens with the answer | Bir soru daha sor — sohbet cevapla birlikte açılır | Posez une autre question : la discussion s'ouvre avec la réponse |
  | `chat.floating.openChat` | Chat | Sohbet | Discussion |

  The send button's accessible name reuses the existing composer key.

## Out of Scope

- The chat-only preview: Phase 34c
- A wide layout for a canvas dragged wide in the split (declined at spec time)
- New arrangements for Experience or Contact beyond the wider column
- Suggestion chips in the floating composer

## Notes

- Scope: everything that only shows in artifact-only view: the wide column, the two-column reflows and the floating composer
- Depends on: Phase 34a (`viewOf`, `setView`, the pane motion), Phase 26 (composer, slash menu), Phase 16 (`ProjectCard`, `@card`)
- Decided at spec time (developer, via questions):
  - **Wide layout:** only in artifact-only view, as in D15 and D16
  - **`/` in artifact-only:** focuses the floating composer; the chat reopens only on send
- Decided at spec time (defaults, change before `/feature load` if you disagree):
  - **Container query, not a prop:** the artifacts are server components passed as nodes, so the reflow is pure CSS on a named container
  - **Project pairing:** the content-driven rule above stands in for D15's hand-placed order (AI pair, Lineup wide, then a pair). It lands the same way with today's content, and new content needs no code change
  - **Shared composer logic:** a hook, not a second copy of `Composer`'s submit and slash code
- Constraints:
  - Hard Constraint 2: the pairing rule reads `featured` and `ai` from content; no project id in code
  - Hard Constraint 4: the floating composer never covers content for good; the canvas body pads below it
  - Hard Constraint 9: input stays plain text through the same submit path
  - Tokens only (`--container-canvas-wide`, `--container-two-col`, `--container-floating`, `--text-hero-wide`); no raw px. Focusable controls transition `color` and `background-color` only
  - Text length: TR and FR placeholders are longer and truncate with an ellipsis. The label stays the accessible name
  - One component per file, `React` first import, template structure, `@/` imports, comments 75 characters at most; `'use client'` only on `FloatingComposer` and the hook
- References: `context/screenshots/claude-design/desktop/d15-artifact-view-only-projects-*`, `d16-artifact-view-only-summary-*`; `context/docs/design-handoff.md` § View toggles
- Verification:
  - `npm test` (message keys; any pure pairing helper, such as `pairProjects` in `src/lib/content/derived.ts`, gets unit tests: AI pair, the first non-AI spanning, odd last, empty groups), `npm run lint` and `npm run build` pass
  - Production build, at 1024, 1280 and 1920px, in light and dark, in EN plus TR and FR, with no console errors:
    - Artifact-only: Summary matches D16 (48px name, 168px photo, About beside Core stack). Projects matches D15's grid with the spanning rule. Credentials sits side by side. Experience, Contact and Everything read well at 1120px
    - The split with the canvas dragged wide: the column stays at 760px with no two-column layout
    - Floating composer: typing a question and sending turns the chat back on, and the answer runs there. `/projects` from its slash menu works. `/cv` downloads with no reopening. "Chat" turns the chat on. While busy it is disabled
    - `/` in artifact-only focuses the floating input; in the other views it behaves as before
    - The last card scrolls clear of the floating bar. The TR and FR placeholders truncate cleanly
    - Reduced motion: the column widens at once
    - 375: no floating composer, no change

**Deviations recorded during implementation**

- `FloatingComposer` lives at `src/components/chat/FloatingComposer.tsx`, not `workspace/canvas/`. `Workspace` owns it and passes it to `Canvas` → `CanvasPane` through a new `footer` slot, so it isn't a Canvas part. It sits with the chat components as a composer
- `SlashMenu` and its `CommandRow` moved from `chat/composer/` to `chat/SlashMenu.tsx` and `chat/slash-menu/CommandRow.tsx`, as both composers now use them (coding standards: a component other files use stays top-level). The composer row classes are shared through a new `chat/styles.ts`
- `src/hooks/use-composer.ts` holds the input state, slash menu, submit and `/cv` download, and also calls `useSlashShortcut`. It returns `inputProps`, `menuProps`, `focusProps`, `submit` and `openMenu`; each composer renders its own markup
- The main composer's `/` shortcut is off only while the floating composer is mounted (`isSplit && view === 'artifact'`). Below 760px with a stored artifact view, the main composer keeps `/`
- The floating composer has no `/` button: D15 shows only Chat, the input and send. Typing `/` opens its slash menu
- Sending and the "Chat" button use `setView('both')` (the eased show) inside `flushSync`, then focus the main composer's input, because the floating input unmounts with the view
- `isWide` follows 34a's pending-aware `view`, so the column widens as a hide starts. Its `max-width` eases with the panes during a toggle only (the row's `data-motion`)
- Paired project cards stack through an `isWide` prop on `ProjectCard`: a half card adds `@two-col/column:` overrides to its row and artwork, and a wide card spans with `SPAN_ROW`. `TWO_COLUMNS` and `SPAN_ROW` are in a new `components/artifacts/styles.ts`, shared by Summary, Projects, Credentials and `ProjectCard`
- `pairProjects(group, hasFeature)` in `derived.ts`: only the featured group spans its first non-AI card; "More projects" only pairs. Any card left alone before a wide card, or at the end, spans too, so the grid never leaves a hole (an odd count of AI projects included)
- Credentials only uses the grid when both certificates and education exist. Today's content has no certificates, so Education shows full width; side by side was not seen with real data
- `SummaryPhoto`'s intrinsic size went from 128 to 168, so the wide photo stays sharp
- Fixed in passing: `SkillRows`' pill list got `content-start items-start`. The wide view showed the primary row's pills stretching to the height of its two-line label (also true at any width where the pills fit one line)
- Everything at 1120px: the hero and About stay stacked (Everything has no Core stack beside About); the project grid reflows inside it. It reads well, with nothing overflowing the column
- Review: `Ctrl+\` / `⌘\` pressed with focus in the floating input now brings the chat back through the same path as "Chat" and focuses the chat's input. Before, the floating input unmounted and focus fell to `<body>`. Re-verified on a production build, along with `/projects` from the floating slash menu
- Review: `useComposer`'s `onChange` takes `ChangeEvent<HTMLInputElement>` instead of a loose shape; one comment shortened to 75 characters
- Tests: `pairProjects` in `derived.test.ts` (8 tests: examples, an exhaustive no-hole check over every AI/non-AI mix up to 7 cards, and the real projects in every locale). Full suite: 470 tests
- Verified on a production build (`next start -p 3001`):
  - Artifact-only at 1280: a 1120px column; Summary matches D16 (48px name, 168px photo, About and Core stack 520px each). Projects: Lineup spans with its artwork left, then pairs with the artwork on top
  - 1024: the column fills the narrower pane (1009px) and still splits; 1920: 1120px. No sideways scroll
  - The split with the canvas dragged wide: the column stays at 760px
  - Floating composer: `/` outside a field focuses it; its slash menu filters (`/pro` → `/projects`); `/cv` downloads with the chat still hidden; a sent question brings the chat back with focus in its input and opens `experience.tsx`; "Chat" turns the chat on and moves focus there. Started while busy: read-only, the busy placeholder, send disabled
  - The last card scrolls clear of the bar (688px vs the bar at 728px)
  - TR and FR: label, "Sohbet"/"Discussion", placeholders and send names; the placeholders fit the 660px bar
  - Reduced motion: the column swaps between 760 and 1120px at once
  - 375: no floating composer; `/` focuses the chat composer
  - Light and dark screenshots in `.playwright-mcp/p34b-*.png`. No console errors

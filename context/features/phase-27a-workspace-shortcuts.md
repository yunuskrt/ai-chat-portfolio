# Phase 27a — Workspace Shortcuts

## Status

Completed

## Goals

- **Workspace actions context**: `src/hooks/use-workspace-actions.ts` (client) exports a `WorkspaceActionsContext` (default `null`), its `WorkspaceActions` type and `useWorkspaceActions()`.
  - The value holds:
    - `open(artifact)`: the same tab-or-sheet rule as `useOpenArtifact`
    - `ask(request)`
    - `isBusy`
    - `askNext`: the intents behind the Ask next buttons
  - `Workspace.tsx` provides it with React 19's `<WorkspaceActionsContext value={…}>`, memoized on its inputs.
  - Without a provider (`/dev/canvas`), the hook returns `null` and the buttons render as before, with no handler.
- **Header slot**:
  - `src/app/[locale]/page.tsx` passes `<Header …/>` to `Workspace` as a `header` prop.
  - `Workspace` renders it first, inside the context, so the DOM order (header, then split) doesn't change.
  - `Header` stays a server component and drops its `onShowEverything` and `onContact` props.
- **Header shortcuts**: Show everything opens `everything` and Contact opens `contact`. Both open the artifact directly with no chat answer, as Hard Constraints 4 and 5 require.
  - From 1024px: the two ghost buttons move into a new client part, `src/components/workspace/header/HeaderShortcuts.tsx`.
  - From 760 to 1023px: `MoreMenu.tsx` reads the hook and drops its callback props.
  - On mobile: `SettingsPopover.tsx` does the same. Each file gains `'use client'`.
  - On mobile, choosing an item closes the popover and opens the sheet.
- **Summary hero buttons**: "See AI projects" opens `projects` and Contact opens `contact`, directly, through `open`.
  - They move into a new client part, `src/components/artifacts/summary-hero/HeroActions.tsx`.
  - `SummaryHero` stays a server component, and the CV link stays a plain `<a download>`.
  - The buttons work the same inside Show everything, which reuses `SummaryHero`.
- **Ask next → chat**:
  - `ASK_NEXT` moves from `AskNext.tsx` into `src/lib/chat/suggestions.ts`.
  - A new `listAskNext(intents)` returns the intents whose ids are in `ASK_NEXT`, in its order. Intents dropped by `resolveChat` (empty sections) are left out.
  - `AskNext.tsx` becomes a client component that reads the hook. Each button calls `ask(askForIntent(label, intent))`, where `label` is the button's own translated text.
  - The buttons use `disabled={isBusy}` with `focusableWhenDisabled`, like the suggestion chips.
  - On mobile, a click closes the sheet first, so the answer can be seen in the chat.
- **Language switch restart**: check on screen that EN, TR and FR each restart the workspace.
  - The checks:
    - new intro
    - Summary open (desktop)
    - empty conversation
    - the cookie is set
  - If the workspace keeps its old state, key `Workspace` by locale in `page.tsx`. That's the only fix allowed here.
- **Tests**: `src/lib/chat/suggestions.test.ts` covers `listAskNext`:
  - the order
  - an intent missing from the list
  - an empty credentials section, built with `resolveChat`, which drops `credentials`
  - the real ids in each locale

## Behaviour

| Control | Where | Does | While busy |
| --- | --- | --- | --- |
| Show everything | Header (button, `…` menu, settings popover), canvas header | Opens `everything`: a tab on desktop, the sheet on mobile | Works; a running answer keeps generating |
| Contact | Header (button, `…` menu, settings popover), Summary hero | Opens `contact` | Works |
| See AI projects | Summary hero | Opens `projects` | Works |
| Ask next buttons | Summary (canvas, sheet, Show everything) | Asks the matching intent; the label becomes the user message | Disabled, still focusable |

Opening a tab while an answer is generating keeps the generating tab. When that answer finishes, its artifact joins the tabs without taking focus, as in `finishGenerating`.

## Out of Scope

- Phase 27b:
  - citation jumps (scroll and the accent ring)
  - hash URLs
  - checking that focus returns after the sheet closes
- The AI-first wording of "See AI projects" and Ask next's "AI projects". Until Phase 31 they open or ask the projects intent, because there is no AI intent yet.
- Chat-only and artifact-only views (Phase 34)

## Notes

- Scope: every control that opens an artifact or asks from outside the chat pane. The page header and the Summary are server-rendered outside `Workspace`'s client tree, so they reach its actions through context.
- No new copy: every label already exists in `messages/{en,tr,fr}.json` (`workspace.header.*`, `artifacts.summary.hero.*`, `artifacts.summary.askNext.*`).
- Depends on:
  - Phase 26: `askForIntent`, `isBusy` and the chip pattern
  - Phase 22: `resolveChat`, which drops intents for empty sections
  - Phases 11, 15 and 20: the buttons, rendered but not wired
- Decided at spec time:
  - Header and hero shortcuts open the artifact directly.
  - Ask next asks the chat, because its label says "ask".
  - An Ask next button sends its own label as the question, the same as a chip.
- Constraints:
  - Hard Constraints 4 and 5: CV and Contact stay one tap away at every width, and Show everything reaches every section without chatting.
  - The Rules in theme.md: one answer at a time, so Ask next disables and looks disabled while busy.
  - `'use client'` goes only on the new parts and on the files that now use the hook. `Header`, `Summary` and `SummaryHero` stay server components.
  - coding-standards § React:
    - one component per file, with parts in the parent's kebab-case subfolder
    - the template
    - `@/` imports
    - comments at most 75 characters
  - Focusable controls use `transition-[color,background-color]`, and buttons are 44px on coarse pointers (kit sizes).
- Verification:
  - `npm test`, `npm run lint` and `npm run build` pass.
  - `/en` at 1280px, light and dark:
    - Show everything and Contact open their tabs.
    - The hero's See AI projects and Contact open `projects.tsx` and `contact.tsx`.
    - Ask next runs an answer, and the buttons are disabled while it runs.
  - At 900px: the `…` menu opens both artifacts.
  - `/tr` at 375px:
    - The settings popover's Show everything and Contact open the sheet.
    - Ask next inside the sheet closes it and answers in the chat.
  - Language switch: `/en` → TR → FR. Each time a new intro shows, Summary is open, earlier messages are gone, and the `<html lang>` and cookie follow.
  - Reduced motion: Ask next's answer appears at once.
  - On-screen checks deferred to this phase:
    - the TR and FR Projects and Experience text, from Phases 16a and 17
    - the TR and FR step strings, from Phase 25

**Deviations recorded during implementation**

- **Language switch restart: fixed with a `bfcacheId` key, not a locale key.**
  - The cause: `cacheComponents: true` makes Next 16 keep up to 3 visited routes alive, hidden, inside React's `<Activity>`. So EN → TR → EN brought the old `/en` conversation back.
  - Keying by locale can't help, because the kept page is the `/en` route itself.
  - The developer chose the fix from the bundled Next docs: `src/components/workspace/ResetOnNavigate.tsx` (client) wraps `Workspace` in `page.tsx` with `<Fragment key={useRouter().bfcacheId}>`.
  - A language-link click now always restarts. Browser Back and Forward still restore the earlier conversation, as a back cache would.
- **Ask next isn't in Show everything.** `Everything` reuses `SummaryHero` but not `AskNext`, so the Behaviour table's "Show everything" for Ask next was wrong. Only the hero buttons work there. Nothing was changed.
- **How the sheet closes for Ask next:** the context's `ask` calls `closeSheet()` and then `ask()`, so any ask from outside the chat pane closes the sheet. On desktop it does nothing.
- **Ask next's types:** `ASK_NEXT` lives in `suggestions.ts` with an exported `AskNextId`. `listAskNext` returns intents typed by that id, so `AskNext` can use the typed `t(id)` message keys. The context's `askNext` is `(AskableIntent & { id: AskNextId })[]`.
- **Browser checks done:**
  - `/en` at 1280px, light and dark:
    - the header's Show everything and Contact
    - the hero's See AI projects and Contact, also inside Show everything
    - Ask next asks, and its buttons are disabled while busy (dark screenshot)
  - At 900px: the `…` menu.
  - `/tr` at 375px: the settings popover's Contact opens the sheet, and Ask next in the sheet closes it and answers in the chat.
  - EN → TR → EN → FR: each time a new intro, Summary only, the right `<html lang>` and cookie, and no old messages.
  - Reduced motion, dark: Ask next's answer appears at once.
  - `/dev/canvas` renders with no provider and no console errors.
  - Deferred on-screen checks: the TR Experience text (months, "günümüz"), the FR Projects text, and the TR and FR step strings ("Çalışıyor… 1 / 4", "4 araç kullanıldı · 1,4 sn", "4 outils utilisés · 1,4 s").

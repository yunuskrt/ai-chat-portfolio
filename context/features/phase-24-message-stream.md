# Phase 24 — Message Stream

## Status

Completed

## Goals

- **`src/lib/chat/reply.ts`**: a pure parser for reply formatting (C3: `**bold**` and `` `code` `` only):
  - `parseReply(text)` returns `ReplySegment[]`, where `ReplySegment = { kind: 'text' | 'bold' | 'code'; text: string }`. There is no nesting. An unclosed marker stays literal text
  - `takeWords(segments, count)` returns the segments cut after the first `count` words. Bold and code keep their style when they are cut, so a reply streaming through `**featured ones first**` never shows raw `**`
  - `toPlainText(segments)`: the text without markers, for the live region
  - Word counts agree with `countWords` in `timing.ts`. The words of the parsed segments equal `countWords(rawText)`, so `visibleWords` from the schedule lines up with what is shown
- **`src/lib/chat/answers.ts`**: `resolveAnswer(source, chat)` turns an `AnswerSource` into what a message shows, `{ reply: string; artifact: ArtifactId | null; citations: Citation[] }`:
  - intro: `chat.intro`, with artifact `summary` (theme.md § Initial load: the intro answer carries the Summary card). There are no citations, because `chat.json` gives the intro none
  - fallback: `chat.fallback`, with no artifact and no citations (theme.md § Fallback)
  - intent: that intent's `reply`, `artifact` and `citations`. An id that isn't in `chat.intents` falls back to the fallback answer, so the page never fails
  - `INTRO_ARTIFACT = 'summary'` is a named constant, and `INITIAL_CANVAS` in `tabs.ts` uses it too
- **Message components** in `src/components/chat/`. The look comes from `context/screenshots/claude-design/specs/component-specs-light-02.png` (ChatMessage) and `-03.png` (ArtifactCard), and screens D04 and M04:
  - `MessageStream.tsx` (`'use client'`): renders `messages` in order and holds the scroll and announce behaviour below. Props: `messages`, `chat: ResolvedChat`, `assistant: { name; photo }`, `activeTab`, `onOpen(artifact)`
  - `message-stream/UserMessage.tsx`:
    - right-aligned soft bubble with a line border, at most 85% wide, radius 18/18/6/18, 15px text
    - the text is always a text node, never HTML (Hard Constraint 9)
    - a message that is only a slash command (`/projects`) renders in mono
    - a visually hidden "You" label goes before the text for screen readers
  - `message-stream/AssistantMessage.tsx`, wrapped in `React.memo`:
    - no bubble: a 26px avatar, then the content column at 15/1.62
    - the order inside is reply, artifact card, citations. The steps block slots in before the reply in Phase 25
    - the reply shows `takeWords(…, visibleWords)` while `steps` or `streaming`, and the whole reply once `done`
    - the artifact card and citations appear only when `done`
    - a visually hidden label with the assistant's name (`profile.name`, from content)
  - `message-stream/assistant-message/ReplyText.tsx`: renders segments as `<strong>` (600) and `<code>` (mono, soft fill, 6px radius). Plain text stays a text node
  - `message-stream/assistant-message/ArtifactCard.tsx`: a button with the `tsx` badge (soft square, accent-text mono), the artifact title from `workspace.artifacts.<id>`, the file name from `ARTIFACT_FILES` (mono, muted), and an end label:
    - desktop (`@split`): "View", or "● Showing" in accent text when `activeTab === artifact`
    - mobile: "Open ↑" in accent text
    - both labels are in the markup and the `@split` container query picks one, so hydration can't flash the wrong label
    - a click calls `onOpen(artifact)`. Card radius 16, line border, focus ring per theme.md
  - `message-stream/assistant-message/Citations.tsx`:
    - a "Sources" label and one chip per citation, labelled `<file>#<anchor>` (for example `projects.tsx#lineup`). Mono, line border, 6px radius; the chips wrap
    - each chip is a button that calls `onOpen(citation.artifact)`
    - nothing renders when there are no citations
  - `message-stream/ReplyAnnouncer.tsx`: a visually hidden `aria-live="polite"` element. It holds `toPlainText` of the last assistant reply that reached `done` after mount, so a finished reply is announced once and the intro isn't announced on load. The visible list isn't live, so words aren't read one by one (coding-standards § Motion & Accessibility)
  - Scroll: when a new user message is added, it is scrolled to the top of the message region (`block: 'start'`; smooth, or instant with reduced motion), so the answer is read from its start (theme.md § Layout: Chat). A streaming answer doesn't pull the list to the bottom
- **Shared avatar**: move `src/components/workspace/header/Avatar.tsx` to `src/components/workspace/Avatar.tsx`, since the header and the chat both use it:
  - a `size` prop: `header` is 34px, radius 10, with the online dot; `chat` is 26px, radius 8, no dot
  - the photo goes through `next/image`, with initials (`getInitials`) when the image fails (C5)
  - `Header.tsx` updates its import, and the old file is removed by the move
- **Workspace wiring**:
  - `src/app/[locale]/page.tsx` passes `getChat(locale)`, the context bar and `assistant: { name, photo }` to `Workspace` in place of the `chat` node
  - `Workspace.tsx` renders `<ChatPane contextBar={…}><MessageStream …/></ChatPane>` from `useCopilot` state
  - `onOpen`: on desktop (`useIsSplit()`, read when clicked) it calls `actions.open(artifact)`, and on mobile `actions.openSheet(artifact)`
  - On `/en`, `/tr` and `/fr` the intro now shows, with its Summary card. Asking comes with the composer (Phase 26) and wiring (Phase 27)
- **Re-render guard** (note from the Phase 21 review): each `wordsShown` tick re-renders `Workspace`
  - `Canvas` and `ArtifactSheet` become `export default React.memo(…)`. Their props are already stable: the reducer keeps the `canvas` reference when nothing changes, `views` comes from the server and `actions` is memoized
  - `AssistantMessage` is memoized, so only the running message re-renders on a tick
- **`/dev/canvas`**:
  - the page passes `getChat('en')` and the assistant, and `CanvasPreview` shows a `MessageStream` (fixed height, scrolling) beside the canvas
  - the sample asks become real ones: one `ask <intent id>` per intent in `chat.intents`, using its reply's `countWords` and step count, plus `ask fallback`
  - `ask long` goes: a real reply has no long text to show, and `timing.test.ts` already covers the cap. Dev labels stay English
- **Tests**:
  - `src/lib/chat/reply.test.ts`:
    - plain text
    - bold
    - code
    - several segments
    - an unclosed `**` or `` ` `` stays literal
    - `takeWords` at 0, mid-bold, mid-code and past the end
    - `toPlainText`
    - for every reply, intro and fallback in `chat.json` in EN, TR and FR: the parsed word count equals `countWords`, and no `**` or `` ` `` survives parsing
  - `src/lib/chat/answers.test.ts`:
    - the intro carries `summary` and no citations
    - the fallback carries no artifact
    - an intent returns its own reply, artifact and citations
    - an unknown intent id gives the fallback

## Content and copy

New `messages/` keys, under a `chat` namespace. The TR and FR text is drafted by the AI:

| Key                    | EN      | TR           | FR      |
| ---------------------- | ------- | ------------ | ------- |
| `chat.message.you`     | You     | Sen          | Vous    |
| `chat.message.sources` | Sources | Kaynaklar    | Sources |
| `chat.card.view`       | View    | Görüntüle    | Voir    |
| `chat.card.showing`    | Showing | Gösteriliyor | Affiché |
| `chat.card.open`       | Open    | Aç           | Ouvrir  |

The artifact titles reuse `workspace.artifacts.*`. Replies, citations and the assistant's name come from `chat.json` and `portfolio.json`. File names and anchors are identifiers and are never translated.

## States

| Message                   | Shows                                                                                        |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| User                      | Bubble with the typed text (mono when it is only a slash command)                            |
| Assistant, `steps`        | Avatar only: the reply has no words yet, and the steps block comes in Phase 25               |
| Assistant, `streaming`    | Avatar and the first `visibleWords` words, with formatting kept                              |
| Assistant, `done`         | Whole reply, then the artifact card (intro and intents) and citations (when the intent has any) |
| Fallback, `done`          | Whole reply only: no card, no citations                                                      |
| Card, desktop             | "View", or "● Showing" when its artifact is the active tab                                   |
| Card, mobile              | "Open ↑", which opens the sheet                                                              |

## Out of Scope

- Steps block, streaming caret, tuned timings and the reduced-motion path for steps and words (Phase 25)
- Composer, suggestion chips, slash menu and the busy lock UI (Phase 26)
- What Phase 27 wires:
  - the matcher calling `ask`
  - an answer opening its artifact by itself
  - a citation scrolling to its anchor with the accent ring, and the hash URL
  - focus returning to the card after the sheet closes
  - the language switch restart

  In this phase a card or citation click only opens the artifact (tab or sheet)
- Chat-only view's inline artifact preview (Phase 34)

## Notes

- Scope: render the session's messages from `useCopilot` state with real chat content, plus the two pure helpers they need. No new reducer actions
- Depends on:
  - Phase 21: the reducer, `visibleWords`, `useCopilot`
  - Phase 22a: `getChat`, `ResolvedChat`
  - Phase 23: the approved `chat.json`
  - Phase 14: the sheet `openSheet` opens
- Constraints:
  - Hard Constraint 9: user text is never HTML, and the reply is parsed into React elements, never `dangerouslySetInnerHTML`
  - Hard Constraints 2 and 11: no reply or name typed into a component, and every label exists in EN, TR and FR
  - coding-standards § React: one component per file, with parts in `message-stream/` subfolders and shared classes in a sibling `styles.ts` if two parts need them
  - Union props (`Message`) keep a single `props` parameter
  - Focusable controls use `transition-[color,background-color]`
  - 44px touch targets below the split for the card and citation chips
- The intro's Summary card shows "● Showing" on desktop at load, because Summary is the active tab
- Verification:
  - `npm test`: `reply.test.ts`, `answers.test.ts`, and the existing suites
  - `npm run lint` and `npm run build` pass
  - `/en` at 1280px:
    - the intro shows with `/` as inline code and the bold words
    - the Summary card reads "● Showing"
    - after closing the Summary tab it reads "View", and a click reopens it
  - `/tr` and `/fr` at 375px:
    - the intro card reads "Aç ↑" / "Ouvrir ↑" and opens the sheet
    - no horizontal scroll at 360px
  - `/dev/canvas`:
    - each `ask <intent>` adds a user bubble, words appear with bold never showing raw `**`, and then the card and citations appear
    - `ask fallback` shows a reply with no card
    - the new user message scrolls to the top of the list
    - a citation click opens its artifact
  - light and dark at both widths, and once with reduced motion (scroll is instant)
  - Screen reader check: the finished reply is announced once, not per word, and the intro isn't announced on load

**Deviations recorded during implementation**

- **`INTRO_ARTIFACT` lives in `src/lib/chat/artifacts.ts`**, not `answers.ts`, so `tabs.ts` doesn't have to import the answers module to use it. `answers.ts` and `INITIAL_CANVAS` both import it from there
- **The scroll follows the growing answer**: placing the question at the top only when it is added did nothing, because the empty answer below it left no room to scroll. The stream now scrolls toward the question on every message update until the answer is `done`
  - it only scrolls down, so a reader who scrolled past the question keeps their place
  - with today's short replies the list stops at its bottom, with the whole question and answer in view; the question reaches the very top only when an answer is longer than the list
- **`onOpen` reads `window.matchMedia(SPLIT_QUERY)` when clicked**, the same query `useIsSplit` uses. The hook isn't used here, so the workspace doesn't re-render on a breakpoint change just for this
- **Touch targets**: the citation chips grow to 44px under `pointer-coarse:`, which is the pattern the sheet chips and segmented buttons already use and what theme.md § Accessibility asks for, rather than "below the split". The artifact card is already over 44px tall
- **`AnswerScript`** (in `answers.ts`) is the part of `ResolvedChat` that messages read: intro, fallback, and each intent's id, reply, artifact and citations. `MessageStream` and `Workspace` take it, and `getChat(locale)` satisfies it
- **A marker must touch its text** (found in `/feature test`): `**` and `` ` `` only format when the character just inside them isn't a space, so `** bold **` and `` ` x ` `` stay literal. Without this, the schedule counts a marker standing alone as a word but the parsed text doesn't, and streaming would stop short. `reply.test.ts` checks that parsing never changes the word count
- **Review fixes** (`/feature review`):
  - `src/hooks/use-open-artifact.ts` (new): the desktop-tab or mobile-sheet click logic. `Workspace` and `CanvasPreview` both needed it, and coding-standards § React sends a hook two files share to `src/hooks/`
  - `ReplyAnnouncer` takes the finished message's id and renders the text in a node keyed by it, so a reply identical to the previous one is still announced. Checked: asking `contact` twice inserts two announcement nodes
  - `ReplyText` and `ReplyAnnouncer` use the template's block body, and the over-long comment in `MessageStream` is shortened
- Verified in the browser:
  - `/en` 1280px light: the intro shows bold and `/` as code, and the card reads "● Showing"; after closing the tab it reads "View", and a click reopens it
  - `/tr` 375px light: "Aç ↑" opens the sheet ("Yönetici özeti"), no horizontal scroll
  - `/fr` 360px dark with reduced motion: "Ouvrir ↑", no overflow
  - `/dev/canvas` 1280px dark:
    - text shown mid-stream keeps `<strong>` with no raw `**`
    - the slash command bubble is mono
    - citations wrap, and a citation click reopens a closed `projects.tsx`
    - the announcer holds the finished reply as plain text

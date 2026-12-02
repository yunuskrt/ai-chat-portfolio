# Phase 26 — Composer

## Status

Completed

## Goals

- **`src/lib/chat/ask.ts`** (new, pure): turns what the visitor sends into one `useCopilot` request
  - `AskRequest` moves here from `use-copilot.ts`, because `lib/` can't import from `hooks/`. The hook imports it back
  - `askForIntent(text, intent)` and `askForFallback(text, fallback)` build an `AskRequest`. `stepCount` is the intent's step count (0 for the fallback). `wordCount` is `countWords` of the reply
  - `planSubmit(text, chat, locale)` returns one of three plans:
    - `{ kind: 'none' }` for blank input
    - `{ kind: 'cv' }` for `/cv`
    - `{ kind: 'ask', request }` otherwise, using `matchInput`. A known slash command or matched keywords give the intent, anything else gives the fallback
  - `CanvasPreview`'s `toAsks` uses `askForIntent` and `askForFallback` instead of building requests itself
- **`src/lib/chat/commands.ts`** (new, pure): the slash menu's data
  - `listCommands(intents)` lists every intent that has a `slash`, plus `/cv`:
    - order follows `ARTIFACT_FILES` (summary, projects, experience, credentials, contact, everything), with `/cv` placed just before `/all`, as in the design
    - each command carries its target: the intent's id and artifact, or the CV
    - commands for empty sections are already gone, because `resolveChat` drops their intents
  - `isSlashQuery(input)` is true while the input is a single `/word` with no space (`/^\/\S*$/`), which is when the menu is open
  - `filterCommands(commands, input)` keeps the commands that start with the typed text, ignoring case. `/` alone keeps them all
  - `moveHighlight(index, delta, count)` steps the highlight and wraps at both ends
- **`src/lib/chat/suggestions.ts`** (new, pure)
  - `listChips(intents)` returns the intents that have a `chipLabel`, sorted by `chipOrder`
  - `fallbackChips(intents)` returns the first `FALLBACK_CHIP_COUNT` (3) chips, for the fallback reply (design D06: three inline suggestions)
- **`src/components/chat/Composer.tsx`** (`'use client'`), pinned in `ChatPane`'s `footer`. From top to bottom: the slash menu overlay, the chips, then the input row. There is no hint line under it (D12, Phase 23). The look comes from `context/screenshots/claude-design/specs/component-specs-light-01.png` (Composer, SuggestionChip), `-02.png` (SlashMenu), and screens D05, D06 and M05:
  - **Input row:** pane fill, line border, radius 16, 52px tall (58px on touch). It holds the text input, a `/` button and the send button
    - the input has a visually hidden label. Enter sends; it's a single line, so there's no Shift+Enter
    - focused: an ink border and a 3px accent-soft ring on the row (`focus-within`). That is the input's visible focus state
    - the `/` button (secondary, 34px, or 44px on touch) puts `/` in the input, focuses it and opens the menu, for mouse and touch users
    - send is the only accent-filled control in the app (on-accent arrow icon). It's `aria-disabled` while the input is blank
    - on send: run `planSubmit`, clear the input, keep focus in it. `/cv` downloads `profile.cv` through a temporary `<a download>`, with no chat message
  - **Busy lock** (`isBusy` from `useCopilot`), theme.md § Rules "One answer at a time":
    - the row gets the soft fill, the placeholder changes to "Answering — one moment…", and the input becomes read-only
    - chips, the `/` button and send get `aria-disabled` and ignore clicks and Enter
    - controls use `aria-disabled` rather than `disabled`, so the focus doesn't drop to `<body>` when an answer starts. The cue is the text change and the fill, not colour alone
  - **`src/components/chat/SuggestionChips.tsx`** (shared: the composer and the fallback reply both use it)
    - pill buttons, 36px on desktop, 44px on touch
    - desktop rows wrap. Below `@split` they stay on one row that scrolls sideways, with the last chip cut at the edge to show there's more
    - labels truncate with an ellipsis inside a max width, and the full label stays the accessible name
    - a chip click asks with the chip's label as the user text and the chip's intent as the source (`askForIntent`), so a label never has to match a keyword
    - wrapped in a `role="group"` with a translated label
  - **`src/components/chat/composer/SlashMenu.tsx`**, plus a row part in `composer/slash-menu/`
    - floats above the input, over the chips, as a card with `shadow-2` and radius 12
    - header: "Commands" and the count of matching commands
    - rows are 38px (44px on touch): the command in accent-text mono, then its description in the current language. The highlighted row has a soft fill and a `↵` key badge
    - footer: `↑↓ move · ↵ run · esc close`
    - with no match, the menu shows "`/xyz` is not a command. Press ↵ to ask it as a question.", and Enter sends it as text, which gets the fallback
  - **Slash menu keyboard and ARIA** (design handoff § Accessibility):
    - the input is a `role="combobox"` with `aria-expanded`, `aria-controls`, `aria-activedescendant` and `aria-autocomplete="list"`. The list is a `role="listbox"` with `role="option"` rows and `aria-selected`
    - the first row is highlighted when the menu opens or the filter changes. ↑ and ↓ move and wrap
    - Enter runs the highlighted command: an intent asks with the command as the text (the user bubble shows it in mono), and `/cv` downloads
    - Tab completes the input to the highlighted command. Esc closes the menu and keeps the text
    - a click on a row runs it, and the menu closes when focus leaves the composer
    - while busy the menu doesn't open
- **The `/` shortcut** (`src/hooks/use-slash-shortcut.ts`, design C7):
  - `/` pressed outside a text field (`input`, `textarea`, `select`, contenteditable) and without modifiers focuses the composer input, with `preventDefault`
  - it is off while the mobile sheet is open, since the sheet traps focus
- **Fallback suggestions:** a fallback reply shows `fallbackChips` under its text once it's done (design order: steps, reply, inline chips, card, citations)
  - they ask the same way as the composer's chips, and are `aria-disabled` while busy
  - `MessageStream` and `AssistantMessage` gain the chips, `isBusy` and an `onAsk` callback
- **Wiring:**
  - `Workspace` gets `cv` (the `profile.cv` href) and the full resolved chat. `AnswerScript` widens to include `slash`, `chipLabel`, `chipOrder` and `keywords`, or `Workspace` takes `ResolvedChat`, whichever is less churn
  - the locale comes from `useLocale()`
  - `Workspace` renders `Composer` in `ChatPane`'s footer, with `isBusy` and `actions.ask`
  - `page.tsx` passes `profile.cv`
  - `/dev/canvas` keeps its ask buttons; nothing else changes there
- **Tests** (colocated, Vitest):
  - `ask.test.ts`:
    - blank input gives `none`, and `/cv` gives `cv`
    - `/projects` gives the projects intent, with its step count and reply word count
    - a Turkish and a French question match in their own language, an English tech word matches from `tr`, and unmatched text gives the fallback with 0 steps
    - `askForIntent` keeps the given text
  - `commands.test.ts`:
    - `listCommands` order, with `/cv` just before `/all`
    - an intent without `slash` is left out, and a chat resolved with an empty credentials section has no `/certs`
    - `isSlashQuery` for `/`, `/ex`, `/projects now` and `hello`
    - `filterCommands` for `/` (all), `/EX` (experience), `/xyz` (none)
    - `moveHighlight` wraps both ways and handles a count of 0
  - `suggestions.test.ts`: chips sorted by `chipOrder` from the real `chat.json`, and `fallbackChips` returns the first three
  - the `use-copilot` import of `AskRequest` still type-checks (build)

## Content and copy

Chip labels, slash commands and the replies come from `chat.json`. Slash command descriptions reuse `workspace.artifacts.*` (the tab titles), so a command and its tab read the same. New `messages/` keys; the TR and FR text is drafted by the AI:

| Key                      | EN                                                       | TR                                                        | FR                                                                       |
| ------------------------ | -------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------ |
| `chat.composer.label`    | Ask a question                                           | Bir soru sor                                              | Posez une question                                                       |
| `chat.composer.placeholder` | Ask about my projects, experience, skills… or type /  | Projelerimi, deneyimimi, yeteneklerimi sor… ya da / yaz   | Posez une question sur mes projets, mon expérience… ou tapez /           |
| `chat.composer.busy`     | Answering — one moment…                                  | Cevaplıyor — bir saniye…                                  | Réponse en cours — un instant…                                           |
| `chat.composer.send`     | Send                                                     | Gönder                                                    | Envoyer                                                                  |
| `chat.composer.commands` | Show commands                                            | Komutları göster                                          | Afficher les commandes                                                   |
| `chat.chips.label`       | Suggestions                                              | Öneriler                                                  | Suggestions                                                              |
| `chat.slash.title`       | Commands                                                 | Komutlar                                                  | Commandes                                                                |
| `chat.slash.cv`          | Download CV (PDF)                                        | CV'yi indir (PDF)                                         | Télécharger le CV (PDF)                                                  |
| `chat.slash.move`        | move                                                     | gez                                                       | naviguer                                                                 |
| `chat.slash.run`         | run                                                      | çalıştır                                                  | exécuter                                                                 |
| `chat.slash.close`       | close                                                    | kapat                                                     | fermer                                                                   |
| `chat.slash.noMatch`     | {command} is not a command. Press ↵ to ask it as a question. | {command} bir komut değil. Soru olarak sormak için ↵ tuşuna bas. | {command} n'est pas une commande. Appuyez sur ↵ pour la poser comme question. |

The placeholder doesn't mention AI work, since there is no AI intent until Phase 31. `{command}` renders in mono. The `↑↓`, `↵` and `esc` key glyphs are identifiers and stay as they are.

## Out of Scope

- Phase 27:
  - citation jumps (scroll and accent ring)
  - `#artifact` hash URLs (D08)
  - wiring the Summary's Ask next buttons to `ask`
  - the language switch restart
- The AI chip's 7px accent marker, and an AI chip at all (Phase 31, with the AI intent)
- The centred 760px composer of chat-only view, and the floating composer of artifact-only view (Phase 34)
- A multi-line input, history recall (↑ in an empty input) or autocomplete of free text

## Notes

- Scope: the composer, chips, slash menu, `/` shortcut and busy lock, and this time sending really asks on `/en`, `/tr` and `/fr`. The developer moved the submit → matcher → `ask` link from Phase 27 into this phase at spec time, so the busy lock and chips can be checked in every language
- Depends on:
  - Phase 22: `matchInput`, `CV_COMMAND`, slash commands and empty-section filtering in `resolveChat`
  - Phase 21/25: `useCopilot`, `isBusy` and the reduced-motion path
  - Phase 24: `MessageStream`, `AssistantMessage` and the mono slash bubble
  - Phase 12: the `ChatPane` footer slot
- Constraints:
  - Hard Constraint 3: unmatched input and unknown commands get the fallback reply; nothing is guessed
  - Hard Constraint 5: the Contact chip and `/contact` are the one-tap path to Contact at every width
  - Hard Constraint 9: typed text is rendered as text (the user bubble already does this)
  - Hard Constraint 11: all new copy in EN, TR and FR
  - coding-standards § Error Handling: a send while busy is visibly disabled, never dropped silently
  - Focusable controls use `transition-[color,background-color]`, and the focus ring is a 2px accent outline with a 2px offset (the input row uses its `focus-within` ring instead)
  - theme.md § Rules: Turkish and French labels can run 30–40% longer, so chips truncate and the placeholder ellipsizes, never overflows
  - one component per file; parts sit in `chat/composer/`, and their shared classes in `chat/composer/styles.ts`
- Verification:
  - `npm test`: `ask.test.ts`, `commands.test.ts`, `suggestions.test.ts` and the existing suites; `npm run lint` and `npm run build` pass
  - `/en` at 1280px, light and dark:
    - a chip asks and the answer runs while the input, chips, `/` and send look and act disabled. It re-enables at done
    - typing "What have you built?" matches projects. Gibberish gives the fallback with three inline chips, and one of them asks
    - `/` opens the menu. `/ex` filters to one row, ↑ ↓ wrap, Tab completes, Esc closes and keeps the text, Enter runs, and `/xyz` shows the no-match line
    - `/cv` downloads the PDF without a chat message
    - pressing `/` on the page (outside a field) focuses the input
  - `/tr` and `/fr`: the placeholder, busy text and menu descriptions are translated. A Turkish question ("projelerini göster") and a French one match. Long chip labels truncate rather than overflow
  - 375px (and 360px): the chips scroll sideways at 44px, the row is 58px, the menu rows are 44px, the page has no horizontal scroll, and the `/` button opens the menu
  - Reduced motion: an ask renders at once and the composer is usable again immediately
  - Keyboard only: Tab reaches the chips, the input, `/` and send, each with a visible focus state; the screen-reader names come from the new keys

**Deviations recorded during implementation**

- **Send stays accent while the input is blank**, as drawn in the design (D05, D06), instead of `aria-disabled`. A blank send just keeps focus in the input. Send is disabled only while busy
- **`chat.slash.noMatch` wraps the command in a `<code>` tag** (`<code>{command}</code> is not a command…`) so `t.rich` can render it in mono. Same in EN, TR and FR
- **Types:**
  - `Workspace` takes `ResolvedChat`, and `AnswerScript` is unchanged
  - `Composer` takes the `SubmitScript` from `ask.ts`, whose intents already carry `slash` and `keywords` through `MatchableIntent`
  - `fallbackChips` takes intents and calls `listChips` itself
- **`aria-disabled` comes from Base UI's `focusableWhenDisabled`** on the kit `Button` and on the chips. It sets `aria-disabled` and `data-disabled` and blocks clicks, while focus stays on the control
- **With no matching command, the input's `aria-expanded` is false.** The note is shown, but no empty listbox is exposed
- **The mobile chip bar has 4px of vertical padding** (`py-1 -my-1`). A sideways-scrolling container clips vertically too, so the focus ring was cut off
- **Verification wording:** "what did you build" doesn't match, because the keyword is `built`. "What have you built?" was used instead (also in `ask.test.ts`)
- **Phase 25 left-over checked:** the TR and FR step summaries now show on screen ("4 araç kullanıldı · 1,4 sn", "4 outils utilisés · 1,4 s")
- **Pre-existing bug found, not fixed here:** the Summary's visually hidden "N more" labels in the skill rows are absolutely positioned outside any positioned ancestor. They extend the document to about 1240px at 1280×800, so the page shows a scrollbar. This is outside this phase's scope and is left for a separate fix
- **No `chat/composer/styles.ts`:** `SlashMenu` and `CommandRow` share no class constants, so the file the constraints mention wasn't needed (coding-standards: a value only one file uses stays in that file)
- **Browser hydration warning:** seen once on `/tr`, because Playwright's screenshot set `caret-color` on the input before hydration. A clean reload shows no errors
- Verified in the browser:
  - `/en` at 1280px, light and dark:
    - a chip asks, and the input, chips, `/` and send become `aria-disabled` with "Answering — one moment…", then re-enable
    - gibberish gives the fallback with three inline chips
    - the slash menu filters `/ex`, ↑ wraps to `/all`, Tab completes, Esc keeps the text, a row click runs it, and `/xyz` shows the note
    - `/cv` downloads `/cv.pdf` with no message
    - `/` from a tab focuses the input
  - `/tr` at 375px: one scrolling chip row, the Turkish menu and busy text, and "projelerini göster" opens projects
  - `/fr` at 360px, dark, reduced motion: the answer renders at once, the composer is usable right away, there's no horizontal scroll, and the chips get the accent focus ring
  - with the mobile sheet open, `/` doesn't take focus out of the dialog

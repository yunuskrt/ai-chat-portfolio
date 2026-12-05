# E03 — More Slash Commands

## Status

Completed

## Goals

- **Content and schema**
  - `chat.json` gains `help: { reply: L, steps: { tool, arg }[] }` (at least one step), validated in `chatSchema`; reply text in § Content
  - `resolveChat` resolves it to `help: { reply: string, steps }`
  - `checkChat` reserves `/help`, `/theme` and `/lang` beside `/cv`: an intent claiming one fails the build with its id. The reserved names move into one `RESERVED_COMMANDS` list next to `CV_COMMAND` in `src/lib/chat/artifacts.ts`
- **Commands** (`src/lib/chat/commands.ts`, pure):
  - `SlashCommand` gains three kinds: `{ kind: 'help' }`, `{ kind: 'theme', theme: ThemePreference }` and `{ kind: 'lang', locale: Locale }`, each with its full `command` text (`/help`, `/theme dark`, `/lang tr`)
  - `listCommands(intents, locale)` keeps today's order (intents by artifact, `/cv` before `/all`), then appends `/help`, `/theme system`, `/theme light`, `/theme dark`, then `/lang` for every locale **except the current one**
  - `isSlashQuery` also stays open for one argument after a command that takes one (`/theme d`, `/lang `), and still closes on a space after any other command
  - `filterCommands` is unchanged: `/theme d` keeps `/theme dark`, `/l` keeps both `/lang` rows
- **Matcher and submit** (`src/lib/chat/matcher.ts`, `src/lib/chat/ask.ts`):
  - `matchInput` returns `{ kind: 'help' }`, `{ kind: 'theme', theme }` or `{ kind: 'lang', locale }` for those commands typed in full, case-insensitive (`/Theme DARK`)
  - `/theme` or `/lang` with a missing or unknown argument gets the fallback reply, like any unknown command
  - `planSubmit` returns `{ kind: 'theme', theme }`, `{ kind: 'lang', locale }`, or an `ask` plan built by a new `askForHelp(text, help)`
- **Help answer** (`src/lib/chat/reducer.ts`, `answers.ts`, `src/hooks/use-copilot.ts`):
  - `AnswerSource` gains `{ kind: 'help' }`. It runs like an intent answer (steps, then streaming) but opens no artifact and leaves the canvas alone, like the fallback
  - `resolveAnswer` returns the help reply and steps, with no artifact and no citations
- **Running a command** (`src/hooks/`):
  - new `use-run-command.ts`: one runner for every command kind, used by the composer (menu and typed submit) and by the help list
    - intent: asks it with the command text as the user message, as today
    - `/cv`: downloads the CV, as today
    - `/help`: asks the help answer
    - `/theme`: sets the preference through the theme store, silently (no chat message); the settings popover shows the new choice
    - `/lang`: switches like the dropdown (`requestPageFocus`, then a push to the same page in the new locale), which restarts the workspace
  - `use-theme-preference.ts` exports `setThemePreference` so the runner can use it without the hook's layout effect
  - the locale switch moves into a small shared hook that `LanguageSelect` also uses, so the two paths can't drift
  - while an answer runs, nothing runs, as today
- **UI**
  - `SlashMenu` describes the new rows through a shared description helper (`src/hooks/use-command-description.ts`), also used by the help list:
    - `/help` → `chat.slash.help`
    - `/theme x` → `chat.slash.theme` with `{name}` = `workspace.theme.<x>`
    - `/lang x` → `chat.slash.lang` with `{name}` = `workspace.language.names.<x>`
  - new `src/components/chat/message-stream/assistant-message/CommandList.tsx`: on a finished help answer, after the reply, a card (radius 12, line border, pane fill) of rows, one per command from `listCommands`. Each row is a button with the command in mono accent text and its description beside it. Hover shows `bg-soft`; rows are disabled while an answer runs; 44px tall on coarse pointers. The group is named `chat.slash.title` ("Commands")
  - clicking a row runs that command through the same runner
  - `MessageStream` computes the command list once and passes it, with the runner, to help answers only
- **UI copy** (`messages/{en,tr,fr}.json`): `chat.slash.help`, `chat.slash.theme` and `chat.slash.lang` (§ Content)
- **Docs**: `context/project-overview.md` (§ C Composer: the new commands; § Data Models: `help` in `chat.json`, the `help` answer source) and `context/theme.md` (§ Slash menu: argument rows, `/theme` silent, `/lang` restarts, `/help` answers with a list)
- **Tests** (Vitest):
  - `commands.test.ts`: order with the new rows; the current locale's `/lang` row is left out; `isSlashQuery` with and without an argument; filtering `/theme d` and `/l`
  - `matcher.test.ts`: `/help`, each `/theme` and `/lang` value, upper case, missing and unknown arguments → fallback, extra words after `/help`
  - `ask.test.ts`: the new plans; `askForHelp` step and word counts
  - `reducer.test.ts` and `answers.test.ts`: a help answer runs steps then streaming, leaves the canvas unchanged, resolves with no artifact
  - `schemas.test.ts`, `load.test.ts`, `chat.test.ts`: `help` required in all three languages with at least one step; reserved commands rejected; the help reply is translated

## Content

**TR and FR are drafts for the developer's review.**

`chat.json` → `help`:

| Field   | EN                                                                                      | TR                                                                                                  | FR                                                                                                                      |
| ------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `reply` | Here's every command you can type. Pick one below, or type `/` any time to open this list. | Yazabileceğin tüm komutlar burada. Aşağıdan birini seç ya da bu listeyi açmak için istediğin zaman `/` yaz. | Voici toutes les commandes que vous pouvez taper. Choisissez-en une ci-dessous, ou tapez `/` à tout moment pour ouvrir cette liste. |
| `steps` | `list_commands("/")` (identifier, not translated)                                       |                                                                                                     |                                                                                                                         |

`messages/` → `chat.slash`:

| Key     | EN                  | TR                     | FR                            |
| ------- | ------------------- | ---------------------- | ----------------------------- |
| `help`  | Show every command  | Tüm komutları göster   | Afficher toutes les commandes |
| `theme` | Appearance: {name}  | Görünüm: {name}        | Apparence : {name}            |
| `lang`  | Language: {name}    | Dil: {name}            | Langue : {name}               |

`{name}` reuses the existing `workspace.theme.*` labels (System, Light, Dark…) and `workspace.language.names.*` (English, Türkçe, Français).

## States

| Typed or picked          | Result                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------- |
| `/help`                  | User message `/help`, then an answer: steps, reply, command list. Canvas unchanged  |
| `/theme dark` (any value) | Theme changes at once; input clears; no chat message; the choice is remembered     |
| `/lang tr` (another one) | Same as the dropdown: `/tr`, workspace restarts with the intro                      |
| `/lang en` on `/en`      | Not in the menu. Typed in full: input clears, nothing else happens                  |
| `/theme`, `/theme blue`  | Fallback reply, like any unknown command                                            |
| Any command while busy   | Nothing runs; the menu stays closed and send is disabled, as today                  |

## Out of Scope

- Free-text "help" ("yardım", "aide") stays a keyword question; it isn't wired to the help answer
- No confirmation message or toast for `/theme` (developer's choice: silent, like `/cv`)
- No change to how `/cv` or the intent commands behave
- No follow-up chips on the help answer; E02 follow-ups only attach to intent answers

## Notes

- Decisions (developer, while speccing): `/help` is a chat answer with a clickable command list; each argument is its own menu row; `/theme` is silent; `/lang` restarts like the dropdown
- Kept as one spec: the command kinds, the menu, the runner and the help list change together, and the build breaks if the new kinds land without the menu handling them
- Command names and arguments are identifiers and stay the same in every language; only their descriptions are translated (project-overview § I)
- Depends on: none (Phase 26 built the menu, E02 the latest chip work in the stream)
- Constraints:
  - Hard Constraints 2, 3 and 11: the help reply comes from `chat.json`, descriptions from `messages/`, in EN, TR and FR
  - `src/lib/chat/` stays pure: it returns plans and command kinds; only hooks touch the theme store, the router or downloads
  - one answer at a time: commands don't run while busy, and help rows look disabled
  - kit parts hold no copy; the help list gets its labels from the description helper
  - every new row and button keeps the 2px accent focus ring and `transition-[color,background-color]`
- Verification:
  - `npm test`, `npm run lint`, `npm run build`
  - 1280px and 375px, light and dark, EN plus TR and FR (all three for the copy):
    - type `/` → the menu lists the new rows after `/all`, without the current language's `/lang`; `/th` filters to the three `/theme` rows
    - `/theme dark` from the menu and typed in full → dark at once, no message, the settings popover shows Dark; reload keeps it; `/theme system` follows the OS again
    - `/lang fr` on `/en` → `/fr` with the French intro; focus lands on the page heading
    - `/help` → steps, reply, the command list; clicking `/projects` in it asks Projects; clicking `/theme light` changes the theme; while an answer runs the rows are disabled
    - `/theme blue` → fallback reply
    - artifact-only view: `/help` from the floating composer reopens the chat with the answer; `/theme dark` changes the theme without reopening it
  - reduced motion: the help answer appears at once
  - keyboard: Tab reaches each help row with the focus ring; Enter runs it
- **Deviations recorded during implementation**
  - `planSubmit` returns one `{ kind: 'command', command }` plan for `/cv`, `/theme` and `/lang`, which the shared runner executes, instead of separate `cv`, `theme` and `lang` plans. `/cv` moved into it, so typed and menu commands take one path
  - `isLocale` (`src/i18n/locales.ts`) and `isThemePreference` (`src/lib/theme/preference.ts`) are now exported for the matcher; intents and `help` share one `stepsSchema`
  - `checkChat`'s message for a reserved slash is now "… is reserved for a built-in command", for `/cv` too
  - `downloadFile` moved from `use-composer.ts` into `use-run-command.ts`
  - `MessageStream` passes `commands` to every assistant message and `AssistantMessage` shows the list only on a finished help answer. `onCommand` is optional, so the dev canvas preview (`/dev/canvas`) shows a help answer without the list
  - FR descriptions put a non-breaking space before ":" (`Apparence : …`), as the empty-canvas text already does

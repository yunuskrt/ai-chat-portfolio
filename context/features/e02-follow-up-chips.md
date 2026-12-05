# E02 — Follow-up Chips

## Status

Completed

## Goals

- **Schema** (`src/lib/content/schemas.ts`): `intentSchema` gains an optional `followUps` list, at most 3 items:
  - each item is `{ intent: slug, question: L }`, a strict object: the intent it asks and the question shown on the chip
  - `chatSchema` checks, for every intent, that each `followUps[].intent` names an existing intent, is not the intent itself, and appears at most once in that list. A broken reference fails the build with the intent id in the message
- **Content** (`src/content/chat.json`): follow-ups for every intent, from § Content below, in EN, TR and FR
- **Resolve** (`src/lib/content/load.ts`): `resolveChat` localizes `question` and drops a follow-up whose target intent was dropped for an empty section. `ResolvedIntent` carries `followUps: { intent: string; question: string }[]` (empty when none)
- **Pure helper** (`src/lib/chat/suggestions.ts`): `listFollowUps(messages, intents)` returns the chips for the conversation as it stands:
  - only when the last message is a finished (`done`) intent answer; otherwise (running, fallback, intro, no answer yet) it returns none
  - the chips are that intent's follow-ups, in file order, as `SuggestionChip`s (`chipLabel` = the question), so `SuggestionChips` and `askForIntent` work unchanged
  - a follow-up whose target intent already has an answer anywhere in `messages` is skipped; when all are skipped it returns none
  - it also returns the id of the message the chips belong to
- **UI**:
  - `MessageStream` computes `listFollowUps` once per render and passes the chips only to the matching `AssistantMessage`
  - `AssistantMessage` renders them **last**, after the artifact card (or chat-only preview) and the citations, with `SuggestionChips`
  - `SuggestionChips` gains an optional group `label` prop (default stays `chat.chips.label`), so the follow-up row is announced as "Follow-up questions"
  - the follow-up row lets a chip grow to the row width before truncating, since questions are longer than the composer's labels; the full question stays the accessible name
  - clicking a chip asks the target intent with the question as the user message (`askForIntent(question, intent)`), exactly like a composer chip
- **UI copy** (`messages/{en,tr,fr}.json`): `chat.followUps.label`: "Follow-up questions" · "Takip soruları" · "Questions de suivi"
- **Docs**: `context/project-overview.md` (§ A Chat Stream: assistant messages also carry follow-up chips; § Data Models: `followUps` on `Intent`) and `context/theme.md` (§ States, Answer running step 5: follow-up chips appear with the citations)
- **Tests** (Vitest):
  - `schemas.test.ts`: more than 3 follow-ups fails; a missing language in `question` fails
  - `chat.test.ts` (or `load.test.ts`): unknown target, self target and a repeated target each fail with the intent id; every follow-up in `chat.json` resolves in all three locales
  - `load.test.ts`: emptying a section drops the follow-ups that point to its intents
  - `suggestions.test.ts`: latest answer only; nothing while an answer runs; nothing after a fallback or on the intro; already-answered targets skipped; all answered → none

## Content

Questions address the assistant, who speaks as Yunus in the first person (`sen` in TR, `vous` in FR, as in the intro). The French question mark takes a non-breaking space before it (` ?`). **TR and FR are drafts for the developer's review.**

| Intent        | Follow-up → target | EN                                 | TR                                           | FR                                            |
| ------------- | ------------------ | ---------------------------------- | -------------------------------------------- | --------------------------------------------- |
| `projects`    | `experience`       | Where have you worked?             | Nerelerde çalıştın?                          | Où avez-vous travaillé ?                      |
|               | `skills`           | What's your tech stack?            | Hangi teknolojileri kullanıyorsun?           | Quelles technologies utilisez-vous ?          |
|               | `contact`          | How can I reach you?               | Sana nasıl ulaşabilirim?                     | Comment vous contacter ?                      |
| `experience`  | `projects`         | What have you built?               | Neler geliştirdin?                           | Qu'avez-vous construit ?                      |
|               | `skills`           | What are your strongest skills?    | En güçlü yeteneklerin neler?                 | Quelles sont vos compétences clés ?           |
|               | `credentials`      | Where did you study?               | Nerede okudun?                               | Où avez-vous étudié ?                         |
| `skills`      | `projects`         | Which projects show these skills?  | Bu yetenekleri hangi projelerde kullandın?   | Quels projets montrent ces compétences ?      |
|               | `experience`       | Where have you worked?             | Nerelerde çalıştın?                          | Où avez-vous travaillé ?                      |
|               | `credentials`      | Where did you study?               | Nerede okudun?                               | Où avez-vous étudié ?                         |
| `credentials` | `experience`       | Where have you worked?             | Nerelerde çalıştın?                          | Où avez-vous travaillé ?                      |
|               | `projects`         | What have you built?               | Neler geliştirdin?                           | Qu'avez-vous construit ?                      |
|               | `contact`          | How can I reach you?               | Sana nasıl ulaşabilirim?                     | Comment vous contacter ?                      |
| `contact`     | `summary`          | Who are you, in short?             | Kısaca kimsin?                               | Qui êtes-vous, en bref ?                      |
|               | `projects`         | What have you built?               | Neler geliştirdin?                           | Qu'avez-vous construit ?                      |
|               | `experience`       | Where have you worked?             | Nerelerde çalıştın?                          | Où avez-vous travaillé ?                      |
| `summary`     | `projects`         | What have you built?               | Neler geliştirdin?                           | Qu'avez-vous construit ?                      |
|               | `experience`       | Where have you worked?             | Nerelerde çalıştın?                          | Où avez-vous travaillé ?                      |
|               | `contact`          | How can I reach you?               | Sana nasıl ulaşabilirim?                     | Comment vous contacter ?                      |
| `everything`  | `contact`          | How can I reach you?               | Sana nasıl ulaşabilirim?                     | Comment vous contacter ?                      |

## States

| Last message                         | Follow-up chips                                       |
| ------------------------------------ | ----------------------------------------------------- |
| Intro (on load)                      | None; the composer chips sit right below              |
| An answer running (steps, streaming) | None anywhere; older answers have already lost theirs |
| Finished intent answer               | Its follow-ups whose targets haven't been answered yet |
| Finished intent answer, all answered | None                                                  |
| Fallback                             | None; the fallback keeps its 3 composer chips         |

## Out of Scope

- The intro gets no follow-ups (developer's choice)
- Fallback chips stay as built in Phase 26
- No follow-ups in the mobile sheet, the canvas or the floating composer; they live in the chat stream only
- Follow-ups are static per intent: no ranking, no randomness (Hard Constraint 3)

## Notes

- Decisions (developer, while speccing): a question per follow-up, not the composer's chip labels; the latest answer only; already-answered targets hidden; nothing on the intro
- "Answered" means an intent answer with that `intentId` exists in `messages`, running or done. The intro's Summary card doesn't count as answering `summary`
- Depends on: none (Phases 22, 24 and 26 built the intents, the stream and `SuggestionChips`)
- Constraints:
  - Hard Constraints 2, 3 and 11: every question comes from `chat.json`, in all three languages; nothing is generated
  - one answer at a time: the chips are gone while an answer runs, so no extra busy handling is needed; `isBusy` is still passed for safety
  - `src/lib/chat/` stays pure; the helper takes messages and intents, no React
  - focus doesn't move when the chips appear; the live region still announces the reply once, not the chips
  - chips use the existing chip tokens; no new colours or motion
- Verification:
  - `npm test`, `npm run lint`, `npm run build`
  - 1280px and 375px, light and dark, EN and TR (all three for the copy): ask Projects → three follow-ups under the citations; click "Where have you worked?" → the question shows as the user message, Experience answers, the Projects answer loses its chips, Experience shows only follow-ups not yet answered
  - keep clicking until every target is answered → the row disappears
  - fallback (type nonsense) → only its 3 suggestion chips, no follow-ups
  - chat-only view: the chips sit under the inline preview's citations
  - reduced motion: the chips appear with the finished answer at once
  - keyboard: Tab reaches each chip after the citations; the group is announced as "Follow-up questions"
  - long FR questions at 375px wrap to new rows or truncate with an ellipsis, never overflow
- **Deviations recorded during implementation**
  - The unknown, self and repeated target tests sit in `schemas.test.ts`, since the check lives in `chatSchema`. `chat.test.ts` instead checks that every intent has follow-ups, that each one survives resolving in all three locales and ends in `?`, and that TR and FR questions are not copies of English
  - `SuggestionChips` gains an `isWide` prop beside `label`: the follow-up row uses `max-w-full`, the composer and fallback rows keep `max-w-56`
  - `MessageStream`'s `chat` prop type widens to intents that carry `followUps`; `AssistantMessage` keeps `AnswerScript`

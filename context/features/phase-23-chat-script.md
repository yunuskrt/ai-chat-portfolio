# Phase 23 — Chat Script (manual)

## Status

Completed

## Goals

What the developer provides. Edit the files directly, or send the changes in chat and the AI applies them.

- **D12 disclosure wording** (the line that says answers are prewritten), in EN, TR and FR. It goes in `messages/{en,tr,fr}.json`:
  - `workspace.contextBar.disclosure`: the mobile context bar, one line that truncates at 360px. Today it holds the provisional Phase 11 draft: "Prewritten answers · no live model" / "Önceden yazılmış yanıtlar · canlı model yok" / "Réponses pré-écrites · aucun modèle en direct"
  - if you choose a longer line for desktop (Open Questions), also `chat.composer.disclosure`, which Phase 26 shows under the composer
- **Review of `src/content/chat.json`**, which Phase 22a drafted. Check each part in all three languages:
  - [ ] `intro`: the first message on load. It's in the first person, mentions projects, experience and skills, and points to the chips and `/`
  - [ ] `fallback`: says the assistant only answers from the portfolio, and points to the chips and `/`
  - [ ] chip labels and their order: Projects, Work experience, Skills, Education, Contact. **Education** is used instead of "Certificates and education" because there are no certificates yet
  - [ ] each intent's `reply`. Things to check:
    - the skills reply names AI engineering first (true for the primary skill group today)
    - the credentials reply mentions education and spoken languages, but not certificates
  - [ ] each intent's keywords in `en`, `tr` and `fr`: anything visitors would type that is missing, or anything misleading
  - [ ] the TR and FR wording overall: **drafted by the AI**, so check tone (`sen` in Turkish, `vous` in French) and naturalness
  - [ ] optional: step labels (`search_knowledge`, `read`, `rank`, `render`…) and citations. Both are identifiers, the same in every language
- **Rules for any edit** (the tests enforce most of them):
  - replies are one or two sentences, with `**bold**` and `` `code` `` only, and no numbers (figures are derived and would drift)
  - no fact that isn't in `portfolio.json`
  - a keyword is a **stem**, not a longer inflected form (`çalış` matches `çalıştın`, `çalıştığın` doesn't)
  - keywords under 4 letters match only as whole words (`sql` won't match `mysql`, so list `mysql` too if it matters)
  - an earlier intent's keyword must not be the start of a later intent's keyword. The test names any keyword that gets taken this way
  - TR and FR are never copies of English (`Contact` as a chip in French is fine)
  - slash command names, file names and step identifiers are never translated
  - no AI intent and no `ai` keyword until Phase 31 (developer decision in 22a)

## Open Questions

- **D12 · disclosure wording**:
  - A: keep the short line everywhere: "Prewritten answers · no live model" (and its TR and FR drafts)
  - B: short line in the mobile context bar, plus the design's longer line under the desktop composer: "Answers come from my own prewritten knowledge base, not a live model." That adds `chat.composer.disclosure` in all three languages
  - C: your own wording, one line or two
- **Anything else in the script** you want changed beyond wording, such as a new intent, a removed chip or a different order. A new intent needs a citation that exists (`checkChat`), and the tests in `src/lib/chat/matcher.test.ts` list one typical question per intent, so they would need a line for it

## Verification

What the AI checks once the input is in place:

- `npm test` passes, in particular:
  - `chat.test.ts`: schema, citations, slash commands, Contact chip, no copied English, no digits, no AI intent
  - `matcher.test.ts`: a natural question per intent in EN, TR and FR, every keyword reaching its own intent, the off-topic fallback
  - the messages test: identical keys in `en`, `tr` and `fr`
- `npm run lint` and `npm run build` pass
- If the disclosure wording changed: `/en`, `/tr` and `/fr` at 375px in light and dark show the new line in the context bar, truncated with an ellipsis and not overflowing. Turkish is the longest
- D12 moves to § Settled in `context/todo.md` only after the developer confirms the wording
- Every change departing from the 22a draft is listed under Notes

## Notes

- Scope: the wording of `chat.json` and the D12 line. No code changes, unless the review asks for a new intent (then its tests follow)
- Depends on: Phase 22a (`chat.json` draft), Phase 22b (matcher and its real-content tests), Phase 11 (`workspace.contextBar.disclosure`)
- The disclosure line under the desktop composer is rendered in Phase 26; this phase only settles its text
- The AI drafted the TR and FR text in 22a; this phase is the developer's review of it (ai-interaction § Content Changes)

**Deviations recorded during implementation**

- **D12 settled as removed** (developer decision): no disclosure line anywhere, and no mention that answers are prewritten or not a model. The developer's reason: the site is a portfolio, visitors aren't looking for a model, and the agent steps are cosmetic. Options A to C are not used
  - `workspace.contextBar.disclosure` was removed from `messages/{en,tr,fr}.json`, and no `chat.composer.disclosure` was added. Phase 26 has no line under the composer
  - `ContextBar.tsx`: mobile now shows the "Knowledge base loaded" line too (truncating, no pills), so the bar keeps one line at every width
  - Docs updated so nothing still requires the line: `project-overview.md` § B and § G, `theme.md` § Layout (composer order, context bar, the D12 bullet) and § Rules (the honesty rule now says answers come only from the content and never invent), and `context/screenshots/notes.md` (D12 and C11 rows, plus the summary line). `context/docs/design-handoff.md` is the external design reference and was left as is; notes.md overrides it
  - `context/todo.md`: D12 moved to § Settled
  - Verified: `/tr` at 375px light, `/fr` at 375px dark ("Bilgi tabanı yüklendi" / "Base de connaissances chargée", no overflow, no horizontal scroll), `/en` at 1280px dark unchanged (line and 7 pills); the old wording is gone from the server HTML in all three locales; 338 tests and lint pass
- **`chat.json` approved as drafted** (developer, Phase 23): the intro, fallback, chips, replies, keywords and the TR and FR wording stay as Phases 22a and 22b left them. The open points keep their drafts:
  - the credentials chip stays "Education / Eğitim / Formation"
  - the skills reply keeps "AI engineering first"
  - French keeps `vous`
  - no `mysql` or `postgres` keyword is added
  - no file change was needed

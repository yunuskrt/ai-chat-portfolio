# Phase 22b — Intent Matcher

## Status

Completed

## Goals

- **`src/lib/chat/normalize.ts`**: `normalizeText(text, locale)`, the one normalization used on both the input and the keywords:
  - `toLocaleLowerCase(locale)`, so Turkish `İ` → `i` and `I` → `ı`
  - then fold `ı` → `i`, so English words typed in Turkish (`AI` → `aı`) still match
  - then strip accents (NFD, remove combining marks): `iletişim` → `iletisim`, `expérience` → `experience`
  - then turn anything that isn't a letter or digit into a space, collapse spaces and trim
  - for matching only; displayed text is never changed
- **`src/lib/chat/matcher.ts`**:
  - `MatchResult = { kind: 'intent'; intent: ResolvedIntent } | { kind: 'cv' } | { kind: 'fallback' }`. `/cv` is `CV_COMMAND` from `src/lib/chat/artifacts.ts` (added in 22a, also used by `checkChat`)
  - `matchInput(input, intents, locale): MatchResult`:
    1. Trim. Blank input → `fallback` (callers never send it; the reducer ignores it too)
    2. **Slash command** when the input starts with `/`. The first token, lowercased, is compared exactly: `/cv` → `cv`; an intent's `slash` → that intent; anything else → `fallback`. An unknown command never falls through to keywords
    3. **Current-locale keywords**: the first intent, in file order, with a matching `keywords.local` entry
    4. **English keywords**: the same pass over `keywords.en`. Skipped in `en`, where it is the same list
    5. Otherwise `fallback`. The matcher never guesses (Hard Constraint 3)
  - Keyword rule:
    - a keyword matches at the **start of a word** in the normalized input, so suffixes and plurals still match (`proje` → `projelerin`, `projet` → `projets`)
    - multi-word keywords match as a phrase from a word start
    - keywords shorter than `MIN_PREFIX_LENGTH = 4` characters after normalization must match a **whole word**, so `ai`, `cv` and `ml` don't match inside `aim`, `cvs` or `html`
  - Takes `ResolvedIntent[]` from `getChat`, which already holds only available artifacts, so hidden sections can't be matched
- **`src/lib/chat/matcher.test.ts`** (mandatory coverage, coding-standards § Testing):
  - With small fixture intents:
    - **order**: two intents share a keyword, and the first in file order wins
    - local keywords beat English ones, even when an earlier intent has the English match
    - **each locale**: an EN, a TR and a FR phrase reach the right intent
    - **English fallback** in `tr` and `fr`
    - **Turkish folding**: `İLETİŞİM`, `iletisim` and `İletişim` all match `iletişim` under `tr`; `AI` typed under `tr` matches `ai`
    - accents folded in FR (`experience` matches `expérience`)
    - word start and the short-keyword whole-word rule
    - punctuation and extra spaces ignored
    - **slash**: `/projects`, `/PROJECTS`, `/projects please`, `/cv` → `cv`, `/unknown` → `fallback`, and `/` alone → `fallback`
    - **fallback**: unmatched text and blank input
  - On the real content (`getChat` per locale): a typical question per intent in EN, TR and FR reaches that intent, and an off-topic question (`what's the weather`) falls back in all three
- **`src/lib/chat/normalize.test.ts`**:
  - Turkish `İ`/`I`/`ı`
  - French accents and ligature-free text
  - punctuation and whitespace
  - the same result for a keyword and its typed variants

## Out of Scope

- Turning a match into `ask` (source, step count, word count) and the CV download for `cv` (Phase 27 wiring)
- The slash menu: listing, filtering as you type, keyboard navigation (Phase 26)
- Rendering the fallback reply and chips (Phase 24)
- Fuzzy matching, typo tolerance or scoring. The rule is deterministic keyword matching in file order (project-overview § Chat content)

## Notes

- Scope: pure matching from text to intent, `cv` or fallback, tested in all three locales. Nothing visible changes
- Depends on: Phase 22a (`chat.json`, `getChat`, `ResolvedIntent`)
- Decided at spec time:
  - **word-start matching with a whole-word rule for short keywords.** Turkish is agglutinative and French pluralizes, so whole-word matching would need every inflected form in `chat.json`. Plain substring matching would make `ai` match `email`
  - **`ı` is folded to `i`** after lowercasing, so English keywords still match when the page is Turkish (`AI` lowercases to `aı` under `tr`)
  - **an unknown slash command is a fallback**, not a keyword search, so `/certificates` doesn't half-match and mislead
  - **`/cv` is a result kind, not an intent**: it downloads the CV without a chat answer (theme.md § Slash menu)
- Constraints:
  - `src/lib/chat/` stays pure: no React, no DOM; input is plain text and never rendered as HTML (Hard Constraint 9)
  - Named constants (`MIN_PREFIX_LENGTH` here, `CV_COMMAND` reused); unions over flags, with `MatchResult` switched exhaustively by callers
  - Matching uses the current locale's keywords, then English. English is never used for displayed text (Hard Constraint 11)
- Verification: `npm test` (new `matcher.test.ts` and `normalize.test.ts`), `npm run lint`, `npm run build` pass

**Deviations recorded during implementation**

- `matchInput` is generic over `MatchableIntent` (`slash` and `keywords` only) and returns the caller's own intent type, by default `ResolvedIntent`. Tests use small fixtures, and Phase 27 still gets the full intent back
- `normalizeText` also splits the French ligatures `œ` → `oe` and `æ` → `ae`, which NFD leaves whole, so typed `oeuvre` matches `œuvre`
- Slash commands are lowercased with plain `toLowerCase`: command names are ASCII, so the locale doesn't matter
- `chat.json` fixes found by the real-content tests:
  - EN credentials `studied` → `study` and `studied` ("Where did you study?" fell back)
  - TR experience `çalıştığın` → `çalış` ("Nerelerde çalıştın?" fell back). A keyword has to be the stem, not a longer inflected form
- The real-content tests also check, in each locale, that every slash command reaches its intent and `/cv` returns `cv`, and that **every keyword typed alone reaches its own intent**, not an earlier one with a word-start prefix. This guards Phase 23 edits. Checked by planting `deney` in projects: the test names `deneyim` as captured
- Extra fixture tests: the 3-to-4-letter boundary of the whole-word rule (`sql` vs `mysql`, `node` vs `nodejs`), and a keyword that normalizes to nothing never matches
- Tests: 338 in 19 files (new `matcher.test.ts` and `normalize.test.ts`)
- Verified: `npm test`, `npm run lint`, `tsc --noEmit` and `npm run build` pass

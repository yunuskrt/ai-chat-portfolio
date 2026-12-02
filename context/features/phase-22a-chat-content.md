# Phase 22a — Chat Content & Loader

## Status

Completed

## Goals

- **`src/lib/content/anchors.ts`**: `getArtifactAnchors(portfolio): Record<ArtifactId, string[]>`, the citation anchors each artifact really renders. It only lists sections that have content, matching the `data-anchor` values already in the components:
  - `summary`: `hero`, `about`, `stack`
  - `projects`: every project `id`
  - `experience`: `skills` (if any skill groups), `experience` and every role `id` (if any roles)
  - `credentials`: `certificates`, `education`, `languages`, each only if its list is non-empty
  - `contact`: `contact`, `email`, `cv`
  - `everything`: the Everything group anchors (`summary`, `skills`, `projects`, `experience`, `credentials`, `contact`), filtered the same way
- **`src/lib/content/derived.ts`**: `getAvailableArtifacts(portfolio): ArtifactId[]`, the artifacts that have something to show, in `ARTIFACT_IDS` order:
  - `summary`, `contact` and `everything`: always
  - `projects`: at least one project
  - `experience`: skills or roles
  - `credentials`: certificates, education or spoken languages

  This is the base for "a section whose list is empty is hidden with its chip and its slash command" (theme.md § Empty content)
- **`src/content/chat.json`**: the first draft, valid against `chatSchema`:
  - `intro` and `fallback` in EN, TR and FR. The fallback says the assistant only answers from the portfolio and points to the chips and `/` (theme.md § Fallback)
  - Intents in this order, which is the tie-break order:

    | id            | artifact      | slash         | chip | cites                         |
    | ------------- | ------------- | ------------- | ---- | ----------------------------- |
    | `projects`    | `projects`    | `/projects`   | 0    | the featured project ids      |
    | `experience`  | `experience`  | `/experience` | 1    | `experience` and the current role |
    | `skills`      | `experience`  | none          | 2    | `skills`                      |
    | `credentials` | `credentials` | `/certs`      | 3    | `education` (no certificates yet) |
    | `contact`     | `contact`     | `/contact`    | 4    | `email`, `cv`                 |
    | `summary`     | `summary`     | `/summary`    | none | `hero`, `about`               |
    | `everything`  | `everything`  | `/all`        | none | none                          |

  - Intent ids match artifact ids where they can, so Phase 27 can map the Summary's Ask next buttons (`summary.askNext.<artifactId>`) straight to intents
  - Keywords per language, including common inflections (TR `proje`, `deneyim`, `iletişim`…; FR `projet`, `expérience`, `contacter`…). Tech terms people type in English stay in `en` (the English list is the fallback in every locale). `cv` and `resume` go to `contact`, which holds the CV block
  - Steps are identifiers, the same in every language (e.g. `search_knowledge("projects")` → `read(projects.json)` → `rank(featured)` → `render(projects.tsx)`), three or four per intent
  - Replies are short (one or two sentences) and may use `**bold**` and `` `code` ``. They state no counts or figures, since those are derived and would drift, and no fact that isn't in `portfolio.json`
  - **No AI intent yet**: the developer decided it waits until Phase 31 adds AI projects. AI keywords fall back for now
- **`src/lib/content/load.ts`**:
  - Parses `chat.json` with `chatSchema` through `parseContent`, at module load next to the portfolio, so invalid chat content fails the build
  - `checkChat(chat, portfolio)` throws one error listing every problem:
    - a citation `anchor` that its `artifact` doesn't render (`getArtifactAnchors`)
    - a `slash` equal to the reserved `/cv`, which downloads the CV and is not an intent

    Intents whose artifact is unavailable are skipped, because they are hidden at run time, not an error
  - `getChat(locale): ResolvedChat`, cached per locale like `getPortfolio`:

    ```ts
    ResolvedIntent = { id; artifact: ArtifactId; chipLabel?: string; chipOrder?: number;
                       slash?: string; keywords: { local: string[]; en: string[] };
                       steps: { tool; arg }[]; reply: string;
                       citations: { artifact; anchor }[] }
    ResolvedChat   = { intro: string; fallback: string; intents: ResolvedIntent[] }
    ```

    Intents keep file order and leave out any whose artifact is unavailable. `keywords.local` is the locale's list and `keywords.en` the English one (the same list in `en`), so the client gets only what the matcher needs
- **Tests**:
  - `src/lib/content/chat.test.ts`, on the real file:
    - `chat.json` parses and passes `checkChat`
    - slash commands are exactly `/summary`, `/projects`, `/experience`, `/certs`, `/contact`, `/all` (project-overview § Composer, without `/cv`)
    - a Contact chip and `/contact` exist (Hard Constraint 5)
    - chip orders are unique and every chip has a label
    - every reply and keyword list is non-empty in all three languages
  - `src/lib/content/anchors.test.ts`:
    - each artifact's anchors for the real content
    - empty lists drop their anchors
    - the Everything groups match `EVERYTHING_GROUPS` in `src/components/artifacts/everything/shared.ts`
  - `src/lib/content/derived.test.ts`: `getAvailableArtifacts` for full content and for each empty case
  - `src/lib/content/load.test.ts`:
    - `checkChat` rejects an unknown anchor and a `/cv` slash, lists every problem, and skips unavailable artifacts
    - `getChat`: one locale's strings, file order kept, unavailable intents dropped, `keywords.en` present in `tr` and `fr`

## Out of Scope

- The matcher and text normalization (Phase 22b)
- The final wording of the intro, replies and chips, and the D12 disclosure line (Phase 23, manual review)
- Rendering anything from `getChat` (Phases 24–27); the page doesn't pass chat to the client yet
- The AI intent and AI chip (Phase 31, with the AI projects)
- Making components import the anchor names (they keep their `data-anchor` literals); `anchors.ts` mirrors them, and Phase 27's citation jump would show any drift

## Notes

- Scope: the chat content file, its validation against the portfolio, and a per-locale resolver. Nothing visible changes
- Depends on: Phase 02 (`chatSchema`, `intentSchema`), Phase 04 (`parseContent`, `prebuild` gate), Phases 15–20 (the `data-anchor` values)
- Decided at spec time (developer): **no AI intent until Phase 31.** Chips start with Projects
- Decided at spec time:
  - **Phase 22 is split** into content and loader (22a) and the matcher (22b). Phase 04 moved the chat cross-checks to "the phase that creates `chat.json`", and the matcher's real-content tests need the loaded intents
  - **empty sections are hidden, not build errors.** `checkChat` skips intents for unavailable artifacts and `getChat` drops them, so emptying a list in `portfolio.json` never forces a `chat.json` edit. Phase 04 had pencilled in "no intent points to an empty section" as a build check; theme.md § Empty content wins
  - **anchors are content-aware**: a citation to a section that is hidden because its list is empty (today: `certificates`) fails `checkChat`
  - **`getChat` resolves on the server** and sends only the current locale plus English keywords (coding-standards § Next.js: localized content is resolved on the server)
- Constraints:
  - Only `src/lib/content/` reads `src/content/` (coding-standards § Boundaries)
  - Every visible text in EN, TR and FR (Hard Constraint 11); slash names, file names, step identifiers and tech names are never translated
  - The chat never invents (Hard Constraint 3): replies state only what `portfolio.json` shows
  - Content types come from `z.infer`; `ResolvedIntent` and `ResolvedChat` are derived from `Intent` and `Chat`, not written by hand
- TR and FR replies, chips and keywords are **drafted** here. Phase 23 is the developer's review of them
- Verification: `npm test`, `npm run lint`, `npm run build` pass. Break `chat.json` once (an unknown anchor, a missing `fr` reply) and confirm `npm run build` fails with a readable message, then revert

**Deviations recorded during implementation**

- `CV_COMMAND = '/cv'` lives in `src/lib/chat/artifacts.ts`, so `checkChat` here and the 22b matcher share one constant. The 22b spec was updated to import it
- The reserved `/cv` check runs on every intent, including those whose artifact is unavailable: a clash with the CV command is wrong either way. Only the anchor check skips unavailable artifacts
- `derived.ts` exports a structural `ContentLists` type (lists and ids only), so the raw and the resolved portfolio both work, plus `hasCredentials`, shared by `getAvailableArtifacts` and `getArtifactAnchors`. `Everything.tsx` keeps its own inline check (not touched)
- `summary` lists `stack` only when there are skill groups (`CoreStack` renders from skills)
- `load.ts` also exports `resolveChat(chat, content, locale)`, the pure resolver behind the cached `getChat`, so it can be tested with fixtures
- `chat.json` draft details:
  - the credentials chip says "Education / Eğitim / Formation", because there are no certificates yet
  - the skills reply names **AI engineering** first (the primary skill group), but the skills keywords leave out AI terms (`ai`, `llm`, `rag`…), so AI questions fall back as decided
  - the skills English list carries tech names from the skills content (`python`, `react`, `typescript`…)
  - credentials cites `education` and `languages`
  - the voice is first person ("I only answer from my portfolio…"), as in the mockup
  - review fix: the TR keyword `iş` became `işler` and `iş geçmiş`. Folding accents turns `iş` into `is`, and local keywords are checked first, so on `/tr` an English "what **is** your stack" would have opened experience instead of skills
- `chat.test.ts` also checks, on the real file: no AI intent and no `ai` keyword yet; every intent survives `getChat` for today's content; each intent's last step is `render(<its artifact file>)`; no keyword belongs to two intents in the same language; TR and FR replies (and the intro and fallback) are not copies of English; replies contain no digits
- Tests: 285 in 17 files (new `chat.test.ts` and `anchors.test.ts`, more cases in `derived.test.ts` and `load.test.ts`)
- Verified:
  - `npm test`, `npm run lint`, `npm run build` pass
  - Broke `chat.json` with an unknown project anchor and a missing `fr` reply: `npm run build` stops in the prebuild tests at `intents[1].reply.fr`
  - With only the bad anchor, a bare `next build` stops while loading the page: `✖ projects: projects has no anchor "no-such-project"`
  - Restored afterwards. Because `load.ts` parses the chat when it is imported, every suite that imports the loader fails along with it, which is intended

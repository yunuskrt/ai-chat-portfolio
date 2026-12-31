# Fix — Chat-First Answers

## Status

Completed

## Goals

Visitors should stay in the chat, as in ChatGPT or claude.ai. Today every answer ends with a large artifact card (in chat only, a tall inline preview) that draws the eye away from the reply. Many answers open a view that adds nothing: "What is your name?" opens Contact. After this fix:

- the reply leads
- one small row under it leads to the view and to the related items
- a model answer opens a view only when that view shows more than the reply

The artifact view stays as it is. Only the way the chat leads to it gets smaller.

### 1. One "See more" row replaces the card and the preview

Under a finished answer that has an artifact there is one line, in this order:

```text
I built Lineup, a cross-platform football
trivia game with live 1v1 duels...

↗ See more in Projects   Lineup   Dev Vault

[Where have you worked?] [How can I reach you?]
```

- **See more link:** a small text button. It holds the lucide `ArrowUpRight` icon and the label `chat.answer.seeMore` ("See more in {title}"), where `{title}` is the translated artifact title (`useArtifactTitle`, so Credentials follows what exists).
  - Its click is today's card click, `openAnswer`:
    - desktop: opens the canvas tab; a hidden canvas reopens beside the chat
    - mobile: opens the sheet
    - an E01 focus lands on its card
  - Style: `text-sm`, `text-accent-text`, underline on hover, the accent focus ring, `transition-[color,background-color]`. At least 34px tall on fine pointers and 44px on coarse pointers.
- **Tags:** the answer's citations, after the link on the same line, wrapping as needed. Each tag:
  - shows the item's name (§ 2)
  - on click works as the citation chips do today (`onCite`: opens its own view, then jumps and rings)
  - looks like today's chip, in the sans font: 13px, `border-line`, `bg-pane`, `text-muted`, `h-8` (`h-11` on coarse pointers)
  - The visible "Sources" label is dropped. The list keeps `aria-label={t('chat.message.sources')}`.
- **Same row everywhere:** split, chat only, artifact only (when the chat is shown again) and mobile. Prewritten answers (chips, follow-ups, Ask next, slash commands) get the same row. Their artifacts and citations are unchanged.
- **Intro:** its Summary card becomes the row "See more in Summary", with no tags.
- **Nothing under:** an answer with no artifact (help, fallback, small talk, a short fact) has no row.
- **Removed:**
  - `assistant-message/ArtifactCard.tsx` and `assistant-message/ArtifactPreview.tsx` (both files deleted)
  - the "Showing" / "View" / "Open ↑" states
  - the chat-only inline preview, with the `previews` prop on `MessageStream` (and its pass-through in `Workspace.tsx`)
  - `latestArtifactAnswer` in `src/lib/chat/answers.ts` and its tests
  - the `--preview-height` token in `globals.css`, if nothing else reads it
- **Where:**
  - a new part `assistant-message/SeeMore.tsx` (the link)
  - `assistant-message/Citations.tsx` renders the tags as `<ul className="contents">`
  - `AssistantMessage.tsx` lays both out in one `flex flex-wrap items-center gap-2` row

### 2. Tags are named by item

- **Item anchors** use the item's own name from content: project `title`, role `company`, certificate and badge `name`. These are proper nouns and stay the same in every language.
  - A new helper `getItemNames(content)` in `src/lib/content/anchors.ts` returns `Partial<Record<ArtifactId, Record<string, string>>>` (anchor → name, per artifact), built from the same lists as `getArtifactAnchors`.
  - The page computes it on the server and passes it down beside `chat`: `page.tsx` → `Workspace` → `MessageStream` → `AssistantMessage` → `Citations`. The views reach the client as rendered elements, so the names can't be read there.
- **Section anchors** use new UI copy, `chat.anchors.<anchor>`, for the fixed set `hero`, `about`, `stack`, `skills`, `experience`, `certificates`, `badges`, `education`, `languages`, `contact`, `email`, `cv`. That set is exported as one constant, beside `getArtifactAnchors`.
- Label: the item name if there is one, else `t('chat.anchors.<anchor>')`. Every citable anchor is one or the other, and a test checks it (§ 6).
- Duplicate labels can't happen: citations are already unique per `artifact#anchor`, and a name repeats only for two items with the same name.

### 3. A model answer opens a view only when it adds more

- **Prompt** (`src/lib/agent/prompt.ts`): the rule "After reading, call show_artifact once, then write the reply…" becomes:
  - call `show_artifact` at most once, and only when a view shows more than the reply, such as projects, roles, skills, certificates, badges, education or contact links
  - for a short fact the reply already gives in full (the name, location, spoken languages, interests), call no `show_artifact`; read the section if needed and answer in one or two sentences
  - when it is called, `found`, the strongest view, up to `MAX_CITATIONS` citations and `focus` work as today (E05, E01)
- **Unchanged:**
  - the no-answer rule: contact with `found: false`, so the row offers "See more in Contact" with no tags, to get in touch
  - the small-talk rule: no tools
- **Tool description** (`src/lib/agent/tools.ts`, `show_artifact`): says the same in one sentence ("Call at most once, only when the view shows more than the reply; skip it for a short fact").
- **Client:** no code change is expected. A model answer with no `artifact` event already ends with no generating tab, no artifact and no row (the small-talk path). Check it:
  - `showArtifact` is the only place that starts the generating tab for a model answer
  - a read-only answer leaves the canvas untouched

### 4. The canvas keeps following answers in split view

- With the canvas showing (both panes), a finished answer with an artifact still switches the canvas to it, and an E01 focus still lands on its card (`useAnswerFocus`). No change.
- Chat only never opens the canvas on its own, as today: the row is the way in.
- Artifact only is unchanged.

### 5. Copy

Added to `messages/{en,tr,fr}.json` (TR and FR are drafts to review):

| Key                       | EN                 | TR                              | FR                     |
| ------------------------- | ------------------ | ------------------------------- | ---------------------- |
| `chat.answer.seeMore`     | See more in {title} | {title} bölümünde daha fazlası | Voir plus dans {title} |
| `chat.anchors.hero`       | Profile            | Profil                          | Profil                 |
| `chat.anchors.about`      | About              | Hakkımda                        | À propos               |
| `chat.anchors.stack`      | Core stack         | Temel teknolojiler              | Stack principal        |
| `chat.anchors.skills`     | Skills             | Yetenekler                      | Compétences            |
| `chat.anchors.experience` | Work experience    | İş deneyimi                     | Expérience             |
| `chat.anchors.certificates` | Certificates     | Sertifikalar                    | Certificats            |
| `chat.anchors.badges`     | Badges             | Rozetler                        | Badges                 |
| `chat.anchors.education`  | Education          | Eğitim                          | Formation              |
| `chat.anchors.languages`  | Languages          | Diller                          | Langues                |
| `chat.anchors.contact`    | Contact            | İletişim                        | Contact                |
| `chat.anchors.email`      | Email              | E-posta                         | E-mail                 |
| `chat.anchors.cv`         | CV                 | CV                              | CV                     |

Removed, as nothing reads them after § 1: the whole `chat.card` namespace (`view`, `showing`, `open`, `preview`, `openInArtifactView`, `showAll`, `showLess`). `chat.message.sources` stays, as the tags' list name.

### 6. Tests

- `anchors.test.ts`:
  - `getItemNames` names every project, role, certificate and badge by its content name
  - every anchor `getArtifactAnchors` returns (except `everything`) either has an item name or is in the section-anchor set
  - every section anchor has a `chat.anchors.*` key in all three message files
- `knowledge.test.ts` / prompt test: the prompt says `show_artifact` is optional and skipped for short facts. The E05 and E01 rule tests still pass.
- `tools.test.ts`: the description test, if one asserts the old wording.
- `answers.test.ts`: the `latestArtifactAnswer` block is removed.
- The message-file key test covers the new and removed copy.

### 7. Docs follow

- `context/project-overview.md`:
  - § A: an answer ends with a See more row (link plus named tags), not an artifact card; a model answer opens a view only when the view shows more
  - § E: mobile opens the sheet from the row's link, not an "Open ↑" card; the intro shows the row
  - § K: chat only has no inline preview; the row's link opens the canvas beside the chat
- `context/theme.md`:
  - § Rules, "The user always knows where content opened": desktop canvas tab; mobile, the See more row
  - § States: Initial load (the intro's row), Answer running step 5 (row instead of card and chips), Citations (tags by name), Mobile sheet (opens from the row or a tag)
- `context/docs/manual-check-topic-answers.md`: chips read as names, not `file#anchor`

## Notes

- Spec: `context/fixes/chat-first-answers.md`
- Branch: `fix/chat-first-answers`
- Developer decisions (2026-12-31):
  - Design: one "See more" row, a link to the view plus the related items as tags; no inline preview and no file card
  - When: only when it adds more; the model skips `show_artifact` for short facts and calls it when a view shows more
  - Split view: kept; a finished answer still switches a showing canvas, and E01 lands on the card; chat only never opens it
  - Tag labels: item names from content (Lineup, Siemens, Full Stack Agentic AI), translated section names for group anchors
- Settled while writing (to confirm in review):
  - the intro keeps a row ("See more in Summary"), as the chat's one link to the Summary; prewritten answers keep their artifacts and get the same row
  - a no-answer still opens Contact with no tags, as the way to get in touch
  - `ArtifactCard.tsx` and `ArtifactPreview.tsx` are deleted, since nothing uses them after the fix
  - `context/docs/design-handoff.md` and the Claude Design screenshots still show the card and the preview; they are superseded on this point and are not edited
- **Deviations recorded during implementation:**
  - The link uses the short view names of the Show everything nav ("Projects", "Summary", "Credentials"), through a new hook `src/hooks/use-view-name.ts`, not `useArtifactTitle`: its titles read "See more in Featured projects", unlike the approved design
  - `/all` reads "Show everything" (existing copy) instead of "See more in Everything"
  - `assistant-message/styles.ts` is deleted too: it held only the card's and the preview's classes
  - The `activeTab` prop left `MessageStream` and `AssistantMessage`: only the card's "Showing" state read it
  - The prompt derives the views worth opening from the sections that exist, so an empty section is never named
  - `context/coding-standards.md`: the sheet returns focus to the control that opened it, no longer "the card"
  - Side effect: a short-fact answer has no follow-up chips, as E02 takes them from the answer's artifact (existing rule and test); the composer's chips stay
- Out of scope: the matcher, `chat.json` intents and their citations, the canvas, tabs and sheet themselves, E2E (Phase 32)
- Browser checks:
  - 1280 split, chat only and artifact only; 375 mobile with the sheet
  - light and dark, reduced motion
  - EN plus TR and FR (new copy)
  - real model: "What is your name?" (no row), "Where are you based?" (no row), "Tell me about Lineup" (row with the Lineup tag, canvas lands on the card in split), "AI engineering" (row with tags across views), "Rust" (See more in Contact, no tags)
  - prewritten: a chip and `/projects`

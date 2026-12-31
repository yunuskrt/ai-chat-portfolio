## AI Chat Portfolio — Project Specification

🤖 **Ask my portfolio anything.**

---

## 📌 Core Idea

The personal portfolio of **Yunus Kerestecioglu**, software engineer (AI, full-stack, back-end, mobile), at `yunuskerestecioglu.com` (D19).

Instead of a scrolling page, the site is a **copilot workspace**. Visitors ask questions in a chat; the assistant shows the steps it takes ("searching projects… reading experience… building card"), streams a short answer, and links to the matching section, an **artifact**, when it shows more than the answer. **AI engineering is the primary positioning hook**: the site itself should feel like an AI product.

Typed questions are answered by a **real model** (E04, OpenAI `gpt-6-luna`, D15) through **one endpoint**, `POST /api/chat`. The model reads Yunus's content through tools and answers only from it. Suggestion chips, follow-up chips and slash commands keep their **prewritten answers** from `chat.json`, and when the model fails or a usage limit hits, the prewritten matcher answers instead (D16). Every page stays static; the endpoint is the only runtime backend.

The site is available in **English (default), Turkish and French**, and in **light and dark** themes.

Two audiences, both served:

- **Curious visitors** who explore by chatting.
- **Recruiters who skim**: CV, contact and a "Show everything" view are always one tap away, and the full content is in the HTML for search engines.

---

## 🧭 User Flow

```text
Visit / ─▶ browser language detected ─▶ /en, /tr or /fr (EN if no match; choice remembered)
          │
Load ─▶ intro message in the chat alone (desktop: chat only, no artifact open)
          │
          ├─ tap a suggestion chip / type a question / type a /command
          │        │
          │        ▼
          │   agent steps run one by one ─▶ reply streams word by word
          │        │
          │        ▼
          │   "See more in …" row under the reply (desktop: canvas tab · mobile: bottom sheet)
          │   tags in that row jump to the cited item
          │
          ├─ "Show everything" ─▶ every section on one page
          ├─ CV ─▶ always in the header · Contact ─▶ header, Contact chip or /contact
          └─ Settings (gear) ─▶ Appearance (System · Light · Dark) and Language (English · Türkçe · Français)
```

---

## ✨ Features

### A) Chat Stream

- Intro message from the assistant on load, with a "See more in Summary" link. Nothing opens by itself: on desktop the workspace starts chat only with an empty canvas, and the Summary opens when the visitor asks (link, chip, `/summary`).
- User messages on one side; assistant messages carry: a collapsible **agent steps** block, the **reply** and, when the answer has an artifact, one small **See more row**: a "See more in Projects" link that opens the view, then the cited items as **tags** named by item ("Lineup", "Improva", "Skills"). The chat leads; there is no artifact card or inline preview. The newest finished answer also ends with up to three **follow-up chips** (E02): questions from `chat.json` that ask other intents, skipping any already answered in the conversation; the intro, the fallback and a model answer with no artifact (a short fact, small talk) have none.
- Replies support bold and inline code only (`**text**`, `` `code` ``), parsed into React elements. No other markdown at MVP.
- Typed questions are answered by the model (E04): its tool calls show as live steps, the reply streams in as it arrives, and the artifact it chose, if any, is linked with its citations. The model opens a view only when it shows more than the reply (projects, roles, skills, credentials, contact links); a short fact such as a name or location is just the reply. A question about a topic or technology ("What do you know about AI engineering?") reads every section with evidence and cites up to six items across them; the section with most of the evidence opens, and a question the content can't answer opens Contact with no citations (E05). A question about one item ("Tell me about Lineup", "What did you do at Siemens?") opens its view at that card and rings it, as a citation does (E01). The model sees the last turns of the conversation; help and fallback answers are left out.
- When the model fails or a limit hits, the running answer becomes the matcher's prewritten answer, starting with one muted line saying live AI answers are paused (`chat.message.fallbackNotice`). Chips, follow-up chips, "Ask next" buttons and slash commands always give the prewritten answers.
- Unmatched questions get a **fallback** reply that says the assistant only answers from the portfolio and offers the suggestion chips. It never guesses.

### B) Agent Steps & Streaming

- For typed questions the steps are the model's real tool calls (`read(projects.json)`, `render(projects.tsx)`), each shown as it starts and checked with its measured duration; the summary uses the real elapsed time. Prewritten answers keep the simulated steps below.
- Each prewritten answer runs a fixed list of steps from its intent, e.g. `search_knowledge("projects")` → `read(projects.json)` → `render(projects.tsx)`. Steps show a spinner, then a check and a duration.
- After the steps, the reply streams word by word, then the artifact opens and the step block collapses to a summary ("Used 4 tools · 1.5s").
- While an answer runs, input and chips are disabled.
- With reduced motion, prewritten steps and reply appear at once; a model reply still appears as it arrives (it is data, not animation), without the caret.
- One muted line under the composer and the floating composer says answers are generated by AI from this portfolio and can be wrong (D18, `chat.composer.aiNote`). It replaces D12's "no disclosure line". Answers still come only from Yunus's own content and never invent (Hard Constraint 3).

### C) Composer

- Text input, send button, a row of **suggestion chips** (AI projects first).
- **Slash commands**: typing `/` opens a menu (`/summary`, `/projects`, `/experience`, `/certs`, `/badges`, `/contact`, `/cv`, `/all`, then `/help`, `/theme system|light|dark` and `/lang` for the other two languages, one row per argument; E03), filtered as you type, keyboard navigable (↑ ↓ Enter Esc). Commands for empty sections are hidden, `/certs` shows only while a certificate exists and `/badges` only while a badge exists. `/help` answers with a clickable list of every command; `/theme` changes the appearance silently, like `/cv`; `/lang` restarts the workspace in that language, like the dropdown. A missing or unknown argument gets the fallback.
- Pressing `/` anywhere outside a text field focuses the composer.
- Free text is matched to an intent by keywords (see Data Models). Order of intent rules decides ties.

### D) Artifact Canvas (desktop)

- Opened artifacts stay as **tabs** named like files (`summary.tsx`, `projects.tsx`…). Tabs can be switched and closed. Closing the active tab activates the last one; closing all shows an empty state that lists the files already seen, to reopen.
- While an answer runs, a **"generating…"** tab with a skeleton is shown, replaced by the artifact when the reply finishes.
- Header shows the artifact title and file name, plus "Show everything".
- Citation tags scroll to a section and briefly highlight it. They do not expand a case study.

### E) Mobile

- Below the breakpoint the chat fills the screen. An answer's **See more** link or tag opens a **bottom sheet** (about 88% height) with the artifact, a row of chips for other opened artifacts, a close button, scrim and Esc to close.
- The Summary does not auto-open on mobile; the intro answer shows its card.
- Header keeps the avatar, name, CV and one settings (gear) button; its popover holds Appearance, Language, Show everything and Contact. Contact is also one tap away through the Contact chip and `/contact`.

### F) Artifacts (portfolio sections)

| Artifact       | File name          | Contains                                                                 |
| -------------- | ------------------ | ------------------------------------------------------------------------ |
| Summary        | `summary.tsx`      | Hero (name, headline, pitch, photo, CV + contact buttons), about, a few derived figures, core stack, "Ask next" buttons |
| Projects       | `projects.tsx`     | Featured projects first (AI first), generated line artwork (D11), category, summary, stack pills, links, expandable case study |
| Experience     | `experience.tsx`   | Skills grouped by area (AI marked primary), work timeline with highlights |
| Credentials    | `credentials.tsx`  | Certificates, then badges, as image cards (purpose, skills, View PDF, Verify; the image opens a larger preview), then education. Titled by what exists: "Education", "Certificates and education", "Badges and education" or "Certificates, badges and education" |
| Contact        | `contact.tsx`      | Email (copy), LinkedIn, GitHub, other links, CV download                 |
| Everything     | `everything.tsx`   | All of the above on one page                                             |

Figures shown on the Summary are **derived from content** (counts of projects, areas, certificates, badges), never typed in. Artifact titles are translated; file names are not.

### G) Header & Shortcuts

- Identity (avatar: the profile photo, later an illustrated avatar; name, role).
- **CV download** (static PDF in `public/`) at every width. **Show everything** and **Contact** as buttons from 1024px; from 760 to 1023px they sit in a `…` menu; on mobile in the settings popover.
- **Settings** (a gear) opens one popover with **Appearance** (System · Light · Dark) and **Language** (a dropdown of language names), see I and J. It is not in the desktop header: it sits at the right of the chat top row, and at the right end of the canvas tab row while the chat is hidden. On mobile it is the header's one settings button.
- **Hide chat** button on desktop, in the chat pane rather than the header (see K).

### H) Search & Sharing

- All content is server-rendered and crawlable in every language (the Everything view or equivalent markup, see D08).
- Per-language metadata, `<html lang>`, `hreflang` alternates (+ `x-default` → EN), a sitemap listing all three languages, robots, Open Graph image and Person structured data.

### I) Languages

- **Locales:** `en` (default), `tr`, `fr`. Library: **next-intl** (used on the previous site).
- **URLs:** every page lives under a locale prefix: `/en`, `/tr`, `/fr`. `/` redirects.
- **First visit:** the browser language (`Accept-Language`) picks `tr` or `fr` when it matches; anything else gets `en`. The chosen language is remembered in a cookie and wins over detection on later visits.
- **Switcher:** a dropdown (English · Türkçe · Français) in the settings popover. Switching changes the URL prefix and restarts the workspace in that language (the intro alone, chat only); the conversation is not carried over.
- **Everything visible is translated:** UI copy (`messages/{en,tr,fr}.json`), portfolio content and chat content (localized fields, see Data Models), metadata and dates (formatted with `Intl` for the locale).
- **Chat per language:** each intent has keywords and a reply per language. Free text is matched against the current language's keywords first, then English keywords (people often type tech terms in English).
- **Same in every language:** slash command names (`/projects`…), artifact file names (`projects.tsx`), agent step identifiers (`search_knowledge("projects")`), proper nouns and tech names. Their labels and descriptions are translated.
- A missing translation fails the build (Hard Constraint 11).

### J) Light and Dark

- Both themes are first-class (palette in theme.md).
- **Default follows the system** (`prefers-color-scheme`). A **settings control** (System · Light · Dark, in the settings popover) overrides it; the choice is remembered on the device (`localStorage`) and can be set back to system.
- The theme is applied before first paint: no flash of the wrong theme.
- Tailwind's `dark:` variant is driven by the theme attribute on `<html>`, so system and toggle use the same styles.

### K) View Toggle (desktop)

- One **chat button** (a panel icon, `⌘\`), in the style of claude.ai's panel button:
  - **Hide chat** sits at the left of a 44px row at the top of the chat pane, aligned with the canvas tab row
  - While the chat is hidden, **Show chat** sits at the left end of the canvas tab row
  - From chat only, Hide chat swaps straight to artifact only
- The canvas has no button: `⌘⇧\` and dragging the divider hide it. The canvas never hides when it is the only pane on.
- Every visit starts **chat only**, and so does the workspace restart after a language switch. The view is not remembered; an explicit open (See more link, citation tag, hash, header shortcut) shows the canvas beside the chat.
- The view is the split's collapsed pane (L): dragging a pane closed switches to the other pane's view, and dragging it back returns to both. The button, shortcuts and drag share one state; the width still starts at 40/60 on every visit.
- **Chat only:** chat takes the full width in a centred 760px column; answers show only their See more row, which opens the canvas beside the chat.
- **Artifact only:** the canvas takes the full width, its content widens to 1120px in two columns; a floating composer stays at the bottom, and sending from it reopens the chat.
- A new answer while chat is hidden still runs; the generating tab appears on the canvas. Below 760px there is no chat button.
- Reference: screens D14–D16 and `context/docs/design-handoff.md` § View toggles. Built in Phase 34, on top of the resizable split (L). The header buttons became the single chat button in Fix — Chat View Button.

### L) Resizable Split (desktop)

- A vertical divider between chat and canvas can be dragged to resize both panes. The chat starts at **40%** whenever both panes show; neither the width nor the view is remembered (see K).
- Limits: the chat is at least **340px** and the canvas at least **420px**, with no maximum. A wide chat keeps its messages and composer in a centred 760px column; artifact cards adapt to the canvas width on their own.
- Dragging past a pane's minimum snaps that pane closed; dragging back reopens it. Double-click or Enter on the divider resets to 40/60.
- Keyboard: the divider is focusable; ← → resize (Shift for larger steps), Home and End go to the minimums, an arrow at a minimum collapses that pane.
- A hidden canvas reopens when an artifact is opened explicitly (See more link, citation tag, hash, header shortcuts); a hidden chat reopens with `/`, which focuses the composer.
- Below 760px there is no divider. Built in Phase 35.

---

## 🗄️ Data Models

All content lives in `src/content/` as JSON and is validated with **Zod** at build time. Types come from `z.infer`. Portfolio facts are in `src/content/portfolio.json` and chat answers in `src/content/chat.json`.

Every human-readable text is a **localized field**; facts that don't change by language (URLs, dates, ids, tech names) are stored once:

```ts
Locale       'en' | 'tr' | 'fr'
L            { en: string; tr: string; fr: string }   // localized text
```

Below, fields typed `L` are localized; a helper picks the current locale's value.

### Portfolio content

```ts
Profile      { name, fullName, headline: L, location: L, pitch: L, bio: L,
               photo, cv: { en, tr?, fr? },            // CV file per language (D14)
               spokenLanguages: { name: L, level: L }[], interests: L[] }
SkillGroup   { area: L, primary?: boolean, items: string[] }   // tech names stay as-is
Experience   { id, company, url, role: L, type: L, start: 'YYYY-MM', end: 'YYYY-MM' | null,
               location: L, summary: L, highlights: L[], tags: string[] }
Project      { id, category: L, featured?: boolean, ai?: boolean, title,
               start, end: 'YYYY-MM' | null,           // null: ongoing (31a)
               summary: L,
               overview?: L, caseStudy?: { problem: L, approach: L, result: L },
               stack: string[], links: { label: L, url }[] }
Education    { school: L, degree: L, location: L, start, end, url }
Certificate  { id, name, issuer, date, purpose: L, skills: string[],   // name, issuer official
               image, pdf?, verifyUrl? }   // image and pdf under /credentials/
Badge        Certificate & { level? }                // official level, not translated
Contact      { email, phone?, location: L, links: { label, url }[] }
```

`id` values are kebab-case and unique; they double as citation anchors. Dates are ISO months; display formatting happens in one helper.

### Chat content

```ts
ArtifactId   'summary' | 'projects' | 'experience' | 'credentials'
             | 'contact' | 'everything'
Condition    'ai-projects' | 'certificates' | 'badges'   // true when content has one (31a, E06b)
Citation     { artifact: ArtifactId, anchor: string }          // fixed
           | { artifact: 'projects', derive: 'featured' | 'ai' } // from content
           | { artifact: 'experience', derive: 'latest-role' }
Intent       { id, artifact: ArtifactId, chipLabel?: L, chipOrder?, slash?,
               keywords: { en: string[]; tr: string[]; fr: string[] },
               keywordsFrom?: 'companies',     // adds company names (31a)
               steps: { tool, arg }[],         // identifiers, not translated
               reply: L,                       // may contain **bold** and `code`
               citations: Citation[],
               followUps?: { intent: string, question: L }[],  // at most 3 (E02)
               when?: Condition,               // hidden while false (31a)
               variants?: { when: Condition, chipLabel?: L, slash?, reply?: L,
                            steps?, citations?: Citation[] }[] }  // first holding wins
```

`chat.json` names no portfolio fact (31a): no project, role or company appears in a reply, keyword or fixed anchor, and a test enforces it. Whatever depends on content is derived when the chat resolves: a derived citation picks up to three projects (featured, or AI, in display order) or the latest role; `keywordsFrom` adds company names; `when` hides an intent such as AI projects while no project is AI; a variant swaps the credentials chip, reply and steps, and adds `/certs`, once a certificate exists; the badges intent (`/badges` and its chip) shows once a badge exists. The Summary's "Ask next" buttons take their labels from these chips, and the projects slot shows AI projects when they exist.

Intents live in `src/content/chat.json`, together with the intro message and the fallback reply (both `L`), the `help` answer (`{ reply: L, steps }`, E03) and the assistant `avatar` (a public path, shown on assistant messages). The matcher normalizes the input (lowercase, Turkish-aware, accents folded) and returns the first intent whose current-locale keywords match, in file order; if none match, it tries the English keywords; then the fallback.

UI copy that is not portfolio content (buttons, empty states, step summaries like "Used 4 tools") lives in `messages/{en,tr,fr}.json` for next-intl.

### Session state (client only, not persisted)

```ts
AnswerSource { kind: 'intro' } | { kind: 'fallback' } | { kind: 'help' }
           | { kind: 'intent', intentId, artifact } | { kind: 'model' }
Generated    { steps: { tool, arg }[], durations: number[], workMs: number,  // measured
               reply: string, artifact: ArtifactId | null, citations,
               focus: string | null }   // anchor of the one item asked about (E01)
Message      { kind: 'user', id, text }
           | { kind: 'assistant', id, source: AnswerSource, phase: 'steps' | 'streaming' | 'done',
               stepsDone: number, visibleWords: number,
               generated?: Generated,   // model answers: what has arrived so far
               notice?: true }          // a failed model answer that became this one
CanvasState  { tabs: ArtifactId[],
               active: ArtifactId | 'generating' | null,
               generating: ArtifactId | null,   // artifact being built; its tab sits last
               seen: ArtifactId[],              // first-seen order, for the empty canvas
               sheet: ArtifactId | null }
Workspace    { messages: Message[], canvas: CanvasState, isBusy: boolean }
```

Tab rules (open, activate, close, generating) are pure functions in `src/lib/chat/tabs.ts`; the reducer (`src/lib/chat/reducer.ts`) calls them. Answer timing is a pure schedule in `src/lib/chat/timing.ts` that `useCopilot` plays back.

Driven by one pure reducer and a `useCopilot` hook. Nothing is stored between visits except the **language cookie** and the **theme preference**.

---

## 🧱 Tech Stack

| Category        | Choice                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------- |
| Repo            | One repository, one app                                                                     |
| Framework       | **Next.js (App Router) + React**, created with `create-next-app@latest`                     |
| Language        | **TypeScript**, strict                                                                      |
| Styling         | **Tailwind CSS v4**, configured in CSS with `@theme`; CSS Modules only where Tailwind is not enough |
| UI components   | **Base UI** parts (D01), restyled to the tokens. Signature pieces (chat stream, agent steps, canvas, sheet) are bespoke |
| Motion          | **CSS only** (D02): keyframes and transitions with a reduced-motion path; no motion library |
| State           | Pure reducer + custom hook. No store library, no server-data library (the one model stream is read by the hook) |
| Validation      | **Zod** for content files at build, and for the chat endpoint's request, events and tool arguments |
| Model           | **OpenAI** `gpt-6-luna` (D15) through the `openai` SDK and the Responses API, called only by `POST /api/chat` |
| Usage limits    | **Upstash Redis** (`@upstash/ratelimit`, REST) counts model answers per hashed IP and for the whole site (D17); in-memory in development without it |
| i18n            | **next-intl**: `[locale]` routing with prefixes, locale detection, `messages/` per locale   |
| Theme           | Class/attribute on `<html>` set before paint; system default + toggle (implementation picked in the theme phase spec) |
| Fonts           | `next/font`: **Geist** and **Geist Mono**, `latin-ext` subset (theme.md)                    |
| Icons           | **lucide-react**, imported per icon                                                         |
| Testing         | **Vitest** for the reducer, matcher, content schemas and helpers; **Playwright** for flows; Playwright MCP for UI review |
| Tooling         | ESLint, Prettier, npm                                                                       |
| Hosting         | **Vercel** with the custom domain (D04)                                                     |
| Analytics       | **Vercel Web Analytics**: cookieless, no consent banner (D10); **Speed Insights** for real page speed (E08) |
| Error alerts    | **Sentry**, by one plain HTTPS request from the server (no SDK, E08): failed, late or paused live answers and uncaught server errors; no visitor text or IP |

---

## 🧩 Architecture

```text
messages/              en.json, tr.json, fr.json (UI copy)
e2e/                   Playwright tests of the built site, with a mocked model
src/
  app/[locale]/        layout, page (the workspace), not-found
  app/api/chat/        the chat endpoint (POST, streams NDJSON), the only runtime backend
  app/dev/             dev-only routes (English only)
  i18n/                next-intl routing and request config
  instrumentation.ts   reports uncaught server errors (E08)
  (request proxy)      locale detection + redirect, file named per the bundled Next.js docs
  components/
    workspace/         header, split layout, canvas, tabs, mobile sheet
    chat/              message stream, agent steps, composer, chips, slash menu
    artifacts/         one folder per artifact + shared section parts
    seo/               Open Graph card
    system/            404 and error page layout
    ui/                kit parts (D01)
    dev/               dev-only helpers
  content/             portfolio.json, chat.json
  hooks/               use-copilot.ts and other hooks
  lib/
    content/           schemas, loader, derived figures — the only reader of src/content
    chat/              reducer, matcher, timing helpers (pure, unit tested)
    agent/             server-only: env, prompt, tools, model loop, outcome log, alerts; protocol.ts is shared;
                       client.ts (the one fetch) and stream-answer.ts run in the browser
    layout/            split and view rules
    seo/               site URL, metadata, hreflang and JSON-LD builders
    theme/             theme preference and contrast helpers
  types/               non-content types
public/                CV PDF, profile photo, project artwork
```

- The page is a Server Component that loads content once, resolves it for the current locale and passes it down; interactive parts are client components.
- Localized content is resolved on the server; client components receive plain strings for one locale.
- `lib/chat` is pure TypeScript with no React, so it is unit tested without mocks.
- The real LLM mode (E04) replaces only the answer source for typed questions, behind the same steps → reply → artifact shape. The model's tools read the same resolved content the page uses (`src/lib/agent/` calls `src/lib/content/`).

---

## 🎯 MVP Scope

- **UI:** header, settings popover with language and appearance, split workspace, chat stream, agent steps, streaming, composer with chips and slash commands, artifact canvas with tabs, chat-only / artifact-only view toggle, mobile bottom sheet, all six artifacts, Show everything
- **Languages:** English, Turkish and French for all UI, content and chat answers; prefixed URLs; browser-language detection
- **Content:** everything in `portfolio.json`, with the developer's updated AI projects, skills and certificates before launch
- **Quality:** responsive (375 → 1440+), keyboard and screen-reader usable, reduced motion, light and dark with a toggle, SEO in all three languages, deployed on the real domain
- **Analytics:** Vercel Web Analytics (D10, Phase 28a)
- **After the MVP features:** extra features E01–E04, ending in real LLM answers (§ Extra Features)

---

## ➕ Extra Features

Work beyond the original plan, tracked in `todo.md` § Extra Features with their own ids (`E01`…). All are built, finished in this order: **E02 → E03 → E04 → E06 → Phase 31 (real content) → E05 → E01 → E07 → E08**. The lines below state the intent; the specs in `context/features/` record what was built.

- **E01 — Project questions.** Asking about one item by name (a project, role, certificate or badge: "tell me about X") opens its view at that card and highlights it, as a citation does. The model names the item as a focus in `show_artifact`, checked by the server; the canvas lands on it when the answer finishes, and in chat only or on mobile the See more link opens at it. Model answers only: the prewritten matcher is unchanged, and stack questions are topic answers (E05).
- **E02 — Follow-up chips.** After each answer, chips suggest the next questions (e.g. after Projects: Experience, Contact). The follow-ups are localized content in `chat.json`; they are disabled while an answer runs, and chips for hidden empty sections are hidden too.
- **E03 — More slash commands.** `/help` answers with the list of commands. `/theme system|light|dark` sets the appearance as the settings popover does. `/lang en|tr|fr` switches the language and restarts the workspace, as the dropdown does. Command names stay the same in every language; their descriptions are translated.
- **E04 — Real LLM mode.** A real model answers visitors' questions about Yunus, grounded only in `src/content/`, through one serverless endpoint; the site becomes a real AI agent about him. Agent steps, streaming and artifacts keep the intent → reply → artifact shape. It changes Hard Constraints 1, 3 and 10, so its spec rewrote them first. Decisions D15–D18 in `todo.md`.
- **E05 — Topic answers.** A typed question about a topic or technology cites related skills, projects, roles, certificates and badges across sections, not only the one view that opens.
- **E06 — Credentials showcase.** Certificates and badges as image cards with a purpose and skills, in Credentials and in the chat.
- **E07 — Site icon.** The site's own favicon and Apple touch icon, in its style and readable on light and dark browser tabs, replacing the Next.js default.
- **E08 — Observability.** The developer learns when the live chat fails, which visitors never see because prewritten answers take over: one log line per typed question (answered, failed or limited, duration, tokens), server error alerts by email through Sentry, and Vercel Speed Insights. Never the visitor's text or IP.

---

## 🔒 Hard Constraints

1. **One runtime backend: the chat endpoint.** `POST /api/chat` is a Route Handler that calls the model (D15) and, from E04b, a counter store (D17). Content stays in `src/content/`; there is no database of content, and every page stays static.
2. **Every fact comes from `src/content/`.** No name, date, project, figure or answer is typed into a component.
3. **The chat never invents.** The model answers only from `src/content/`, read through its tools, and says so when the content has no answer. Chips and slash commands give the prewritten answers (D16). When the model fails or a limit hits, the prewritten matcher answers, then the fallback.
4. **Everything is reachable without chatting.** Show everything and the header shortcuts cover every section; content is in the server HTML.
5. **CV and contact are always one tap away** on every screen size. CV is in the header at every width; Contact is a header button from 1024px and, at every width, one tap away through the Contact chip and `/contact`.
6. **Desktop and mobile are both first-class**: split workspace above the breakpoint, full-screen chat + bottom sheet below. No horizontal page scroll at 360px.
7. **Agent steps and streaming are presentation only.** They never block reading: reduced motion shows the result at once.
8. **Content is validated at build.** Invalid or missing required content fails the build, never the visitor's page.
9. **User-typed text is treated as text,** never rendered as HTML.
10. **No secrets in the repo or the client bundle.** The model key, store credentials and alert address (`SENTRY_DSN`) live only in server environment variables (`.env.local`, Vercel), never `NEXT_PUBLIC_`; the modules that read them import `server-only`.
11. **Every visible text exists in EN, TR and FR.** UI copy, content and chat replies; a missing translation fails the build. English is the default and the fallback for keyword matching only, never for displayed text.
12. **Every route is locale-prefixed** (`/en`, `/tr`, `/fr`); `/` only redirects.
13. **Light and dark are equal.** Every screen and state is checked in both; the stored theme is applied before first paint.

E04 (real LLM mode) rewrote 1, 3 and 10 (E04a).

---

## ❓ Open Decisions

Tracked with their phases in `todo.md` (§ Open Decisions). Do not implement a choice for an open decision without asking.

---

## 📌 Status

- **Live since 2027-01-01** at `https://yunuskerestecioglu.com`, on Vercel, in place of the old portfolio (Phase 33). Every phase and the extra features E01–E08 are built. The design is Claude Design v1 (`context/docs/design-handoff.md`, `design-tokens.css`, `context/screenshots/claude-design/`), with the Phase 06 decisions in `context/screenshots/notes.md`. It replaces mockup v2.
- The real content is in (Phase 31): CV, projects, skills and certificates in all three languages, with no `TODO` fields left.
- Settled: three languages with prefixed URLs and detection; light and dark with a toggle; palette and type, motion, UI kit, project visuals (Phase 06). There is no blog or Writing section (removed).
- The UI is built against the real content files from the first artifact phase, so updating content later needs no code change.
- The Playwright suite covers the chat, the workspace, every artifact, the pages and accessibility (Phase 32a, 32b).
- A separate check asks the real model 12 questions, once, before launch (Phase 32c).
- Every push to `main` goes live by itself. After a deployment, `npm run e2e:site` checks the live site (Phase 33a).

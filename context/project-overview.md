## AI Chat Portfolio — Project Specification

🤖 **Ask my portfolio anything.**

---

## 📌 Core Idea

The personal portfolio of **Yunus Kerestecioglu**, software engineer (AI, full-stack, back-end, mobile), at `yunuskerestecioglu.com`.

Instead of a scrolling page, the site is a **copilot workspace**. Visitors ask questions in a chat; the assistant shows the steps it takes ("searching projects… reading experience… building card"), streams a short answer, and opens the matching section as an **artifact** card. **AI engineering is the primary positioning hook**: the site itself should feel like an AI product.

There is **no LLM and no backend**. Every answer is prewritten and matched on the client, so the site is fast, free to host and never says anything untrue.

Two audiences, both served:

- **Curious visitors** who explore by chatting.
- **Recruiters who skim**: CV, contact and a "Show everything" view are always one tap away, and the full content is in the HTML for search engines.

---

## 🧭 User Flow

```text
Load ─▶ intro message + Summary artifact already open
          │
          ├─ tap a suggestion chip / type a question / type a /command
          │        │
          │        ▼
          │   agent steps run one by one ─▶ reply streams word by word
          │        │
          │        ▼
          │   artifact opens (desktop: canvas tab · mobile: "Open ↑" card → bottom sheet)
          │   citations under the reply jump to a section of that artifact
          │
          ├─ "Show everything" ─▶ every section on one page
          └─ CV / Contact ─▶ always in the header
```

---

## ✨ Features

### A) Chat Stream

- Intro message from the assistant on load; the Summary artifact opens with it (desktop) without the user asking.
- User messages on one side; assistant messages carry: a collapsible **agent steps** block, the **reply**, an **artifact card** and **citation chips**.
- Replies support bold text only (`**text**`), rendered safely. No other markdown at MVP.
- Unmatched questions get a **fallback** reply that says the assistant only answers from the portfolio and offers the suggestion chips. It never guesses.

### B) Agent Steps & Streaming (simulated)

- Each answer runs a fixed list of steps from its intent, e.g. `search_knowledge("projects")` → `read(projects.json)` → `render(projects.tsx)`. Steps show a spinner, then a check and a duration.
- After the steps, the reply streams word by word, then the artifact opens and the step block collapses to a summary ("Used 4 tools · 1.5s").
- While an answer runs, input and chips are disabled.
- With reduced motion, steps and reply appear at once.
- These steps are presentation. The site states that answers are prewritten from Yunus's own content (wording: open decision D12).

### C) Composer

- Text input, send button, a row of **suggestion chips** (AI projects first).
- **Slash commands**: typing `/` opens a menu (`/summary`, `/projects`, `/experience`, `/certs`, `/blog`, `/contact`, `/cv`, `/all`), filtered as you type, keyboard navigable (↑ ↓ Enter Esc).
- Free text is matched to an intent by keywords (see Data Models). Order of intent rules decides ties.

### D) Artifact Canvas (desktop)

- Opened artifacts stay as **tabs** named like files (`summary.tsx`, `projects.tsx`…). Tabs can be switched and closed. Closing the active tab activates the last one; closing all shows an empty state.
- While an answer runs, a **"generating…"** tab with a skeleton is shown, replaced by the artifact when the reply finishes.
- Header shows the artifact title and file name, plus "Show everything".
- Citation chips scroll to a section and briefly highlight it.

### E) Mobile

- Below the breakpoint the chat fills the screen. Each answer's artifact card says **"Open ↑"** and opens a **bottom sheet** (about 88% height) with the artifact, a row of chips for other opened artifacts, a close button, scrim and Esc to close.
- The Summary does not auto-open on mobile; the intro answer shows its card.
- Header keeps CV; Contact and Show everything move into chat commands / the sheet (exact placement: theme.md).

### F) Artifacts (portfolio sections)

| Artifact       | File name          | Contains                                                                 |
| -------------- | ------------------ | ------------------------------------------------------------------------ |
| Summary        | `summary.tsx`      | Hero (name, headline, status, pitch, photo, CV + contact buttons), about, a few derived figures, core stack, "Ask next" buttons |
| Projects       | `projects.tsx`     | Featured projects first (AI first), category, summary, stack pills, links, expandable case study |
| Experience     | `experience.tsx`   | Skills grouped by area (AI marked primary), work timeline with highlights |
| Credentials    | `credentials.tsx`  | Certificates (with verify links), education                              |
| Writing        | `writing.md`       | Blog posts (section behaviour when empty: D09)                           |
| Contact        | `contact.tsx`      | Email (copy), LinkedIn, GitHub, other links, CV download                 |
| Everything     | `everything.tsx`   | All of the above on one page                                             |

Figures shown on the Summary are **derived from content** (counts of projects, areas, certificates), never typed in.

### G) Header & Shortcuts

- Identity (avatar, name, "Portfolio copilot" + role), availability status.
- **CV download** (static PDF in `public/`), **Contact**, **Show everything** on desktop.

### H) Search & Sharing

- All content is server-rendered and crawlable (the Everything view or equivalent markup, see D08).
- Metadata, Open Graph image, sitemap, robots and Person structured data.

---

## 🗄️ Data Models

All content lives in `src/content/` as JSON and is validated with **Zod** at build time. Types come from `z.infer`. The starting data is `src/content/portfolio.json`, extracted from the previous site and CV; fields marked `TODO` are filled in by the developer (Phase 28).

### Portfolio content

```ts
Profile      { name, fullName, headline, location, status, photo, cv,
               spokenLanguages: { name, level }[], interests: string[] }
SkillGroup   { area, primary?: boolean, items: string[] }
Experience   { company, url, role, type, start: 'YYYY-MM', end: 'YYYY-MM' | null,
               location, summary, highlights: string[], tags: string[] }
Project      { id, category, featured?: boolean, title, start, end, summary,
               overview?, caseStudy?: { problem, approach, result },
               stack: string[], links: { label, url }[] }
Education    { school, degree, location, start, end, url }
Certificate  { name, issuer, date, verifyUrl }
Post         { title, date, url, excerpt }
Contact      { email, phone?, location, links: { label, url }[] }
```

`id` values are kebab-case and unique; they double as citation anchors. Dates are ISO months; display formatting happens in one helper.

### Chat content

```ts
ArtifactId   'summary' | 'projects' | 'experience' | 'credentials'
             | 'writing' | 'contact' | 'everything'
Intent       { id, artifact: ArtifactId, chipLabel?, chipOrder?, slash?,
               keywords: string[], steps: { tool, arg }[],
               reply: string,                 // may contain **bold**
               citations: { artifact: ArtifactId, anchor: string }[] }
```

Intents live in `src/content/chat.json`, together with the intro message and the fallback reply. The matcher lowercases the input and returns the first intent whose keywords match, in file order.

### Session state (client only, not persisted)

```ts
Message      { kind: 'user', id, text }
           | { kind: 'assistant', id, intentId | null, phase: 'steps' | 'streaming' | 'done',
               stepsDone: number, visibleWords: number }
Workspace    { messages: Message[], tabs: ArtifactId[], activeTab: ArtifactId | null,
               isBusy: boolean, sheet: ArtifactId | null }
```

Driven by one pure reducer and a `useCopilot` hook. Nothing is stored between visits (theme preference aside, if D07 adds a toggle).

---

## 🧱 Tech Stack

| Category        | Choice                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------- |
| Repo            | One repository, one app                                                                     |
| Framework       | **Next.js (App Router) + React**, created with `create-next-app@latest`                     |
| Language        | **TypeScript**, strict                                                                      |
| Styling         | **Tailwind CSS v4**, configured in CSS with `@theme`; CSS Modules only where Tailwind is not enough |
| UI components   | Kit: open decision D01. Signature pieces (chat stream, agent steps, canvas, sheet) are bespoke |
| Motion          | Open decision D02 (CSS only, or the `motion` library)                                       |
| State           | Pure reducer + custom hook. No store library, no server-data library (there is no server data) |
| Validation      | **Zod** for content files at build                                                          |
| Fonts           | `next/font` (families per theme.md)                                                         |
| Testing         | **Vitest** for the reducer, matcher, content schemas and helpers; **Playwright** for flows; Playwright MCP for UI review |
| Tooling         | ESLint, Prettier, npm                                                                       |
| Hosting         | Open decision D04                                                                           |

---

## 🧩 Architecture

```text
src/
  app/                 layout, page (the workspace), not-found, dev/ routes
  components/
    workspace/         header, split layout, canvas, tabs, mobile sheet
    chat/              message stream, agent steps, composer, chips, slash menu
    artifacts/         one folder per artifact + shared section parts
    ui/                kit parts (D01)
    dev/               dev-only helpers
  content/             portfolio.json, chat.json
  hooks/               use-copilot.ts and other hooks
  lib/
    content/           schemas, loader, derived figures — the only reader of src/content
    chat/              reducer, matcher, timing helpers (pure, unit tested)
  types/               non-content types
public/                CV PDF, profile photo, OG image
```

- The page is a Server Component that loads content once and passes it down; interactive parts are client components.
- `lib/chat` is pure TypeScript with no React, so it is unit tested without mocks.
- A future real-LLM mode (Deferred) would replace only the answer source behind the same intent → reply → artifact shape.

---

## 🎯 MVP Scope

- **UI:** header, split workspace, chat stream, agent steps, streaming, composer with chips and slash commands, artifact canvas with tabs, mobile bottom sheet, all seven artifacts, Show everything
- **Content:** everything in `portfolio.json`, with the developer's updated AI projects, skills and certificates before launch
- **Quality:** responsive (375 → 1440+), keyboard and screen-reader usable, reduced motion, light and dark, SEO basics, deployed on the real domain
- **Postponed:** real LLM answers, analytics (D10), blog content, extra languages if D03 says so

---

## 🔒 Hard Constraints

1. **No runtime backend, database or LLM.** Answers are prewritten and deterministic.
2. **Every fact comes from `src/content/`.** No name, date, project, figure or answer is typed into a component.
3. **The chat never invents.** Unmatched input gets the fallback reply; nothing is generated.
4. **Everything is reachable without chatting.** Show everything and the header shortcuts cover every section; content is in the server HTML.
5. **CV and contact are always one tap away** on every screen size.
6. **Desktop and mobile are both first-class**: split workspace above the breakpoint, full-screen chat + bottom sheet below. No horizontal page scroll at 360px.
7. **Agent steps and streaming are presentation only.** They never block reading: reduced motion shows the result at once.
8. **Content is validated at build.** Invalid or missing required content fails the build, never the visitor's page.
9. **User-typed text is treated as text,** never rendered as HTML.
10. **No secrets in the repo or the client bundle.** The MVP needs no environment variables.

---

## ❓ Open Decisions

Tracked with their phases in `todo.md` (§ Open Decisions). Do not implement a choice for an open decision without asking.

---

## 📌 Status

- **Setup stage.** Design direction agreed from an interactive mockup (AI copilot workspace, v2); it is a base, not a strict spec. Reference screenshots will refine it (Phase 04).
- Content comes from the previous site and CV; AI projects, AI skills, certificates and the new headline are still `TODO`.
- The UI is built against the real content files from the first artifact phase, so updating content later needs no code change.

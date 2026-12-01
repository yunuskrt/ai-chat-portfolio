# AI Chat Portfolio — Build Phases

One repository, one app. Line order is build order; the current phase is the first `- [ ]` line in the file.

Workflow per phase: `/todo spec` → `/feature load <spec>` → `/feature start` → `/feature test` → `/feature review` → `/feature complete`.

This todo file is for developer-side use. **It is also the history:** completed phases stay checked at the top in the order they were finished, and completed fixes are added there as `Fix` lines by `/feature complete`.

Phases marked **(manual)** need input only the developer can provide. `/todo spec` turns them into a checklist instead of code.

`→ needs <ID>` marks a dependency on an earlier phase or an open decision (`D01`…).

---

## Part 1 — Foundation

- [ ] **Phase 01 — Scaffold Setup**: Prettier, template ESLint rules, strict TS, Vitest, boilerplate cleared, `@/` checked.
- [ ] **Phase 02 — Content Schemas**: Zod schemas and `z.infer` types for every portfolio section and chat intent.
- [ ] **Phase 03 — Content Loader**: `src/lib/content/` loader and derived helpers; invalid content fails the build. → needs 02
- [ ] **Phase 04 — Design References (manual)**: Screenshots and notes in `context/screenshots/`; settle D01, D02, D07, D11, D13.
- [ ] **Phase 05 — Theme Setup**: Tokens, Tailwind v4 `@theme`, fonts and light/dark from `theme.md`. → needs 04
- [ ] **Phase 06 — Theme Preview Route**: Internal `/dev/theme` with palette, type scale, spacing and states.
- [ ] **Phase 07 — UI Kit**: Chosen kit parts in `components/ui/`, restyled to the theme. → needs D01

## Part 2 — Workspace Shell

- [ ] **Phase 08 — App Shell & Header**: Root layout, metadata basics, header with identity, status, CV and Contact.
- [ ] **Phase 09 — Split Workspace Layout**: 40/60 desktop split, single-column mobile, scroll regions, breakpoint.
- [ ] **Phase 10 — Artifact Canvas**: Tabs open, switch and close, header, generating skeleton, empty state.
- [ ] **Phase 11 — Mobile Artifact Sheet**: Bottom sheet, scrim, artifact chips, focus trap, Esc and close.

## Part 3 — Artifacts

- [ ] **Phase 12 — Summary Artifact**: Hero, about, derived figures, core stack, Ask next buttons. → needs 03
- [ ] **Phase 13 — Projects Artifact**: Featured-first cards, stack pills, links, case study expand. → needs D11
- [ ] **Phase 14 — Experience Artifact**: Skills grouped by area with AI primary, work timeline with highlights.
- [ ] **Phase 15 — Credentials Artifact**: Certificates with verify links, education list.
- [ ] **Phase 16 — Contact & Writing Artifacts**: Contact card, copy email, CV download, writing list. → needs D06, D09
- [ ] **Phase 17 — Show Everything View**: All sections on one page, anchors, server-rendered for search. → needs D08

## Part 4 — Chat Engine

- [ ] **Phase 18 — Chat Reducer**: Pure workspace reducer and `useCopilot` hook skeleton, unit tested.
- [ ] **Phase 19 — Intent Matcher**: Keyword matching, slash commands, fallback, intent integrity test.
- [ ] **Phase 20 — Chat Script (manual)**: Review and rewrite intro, intents, replies, chips in `chat.json`.
- [ ] **Phase 21 — Message Stream**: User and assistant messages, bold-only replies, artifact card, citations.
- [ ] **Phase 22 — Agent Steps & Streaming**: Step timeline, word streaming, skeleton handoff, reduced motion.
- [ ] **Phase 23 — Composer**: Input, suggestion chips, slash menu with keyboard navigation, busy lock.
- [ ] **Phase 24 — Workspace Wiring**: Intro on load, answers open artifacts, citations jump, mobile cards.

## Part 5 — Polish & Launch

- [ ] **Phase 25 — SEO & Metadata**: Metadata, OG image, sitemap, robots, Person JSON-LD.
- [ ] **Phase 26 — Motion & A11y Pass**: Reduced motion everywhere, focus order, live region, contrast checks.
- [ ] **Phase 27 — System States**: 404 page, error boundary, empty-section rules, no-JS reading path.
- [ ] **Phase 28 — Real Content (manual)**: Updated CV, photo, AI projects and skills, certificates in content.
- [ ] **Phase 29 — E2E Suite**: Playwright flows on desktop and mobile viewports, light and dark.
- [ ] **Phase 30 — Deployment (manual)**: Host, production build, domain switch from the old site. → needs D04

---

## Open Decisions

Settle each before the phase that needs it. Update the row only when the developer confirms.

| ID  | Decision                                  | Options                                                     | Needed by |
| --- | ----------------------------------------- | ----------------------------------------------------------- | --------- |
| D01 | UI kit                                    | shadcn/ui · Base UI parts as before · bespoke only          | 07        |
| D02 | Motion                                    | CSS only · `motion` library                                 | 05        |
| D03 | Languages                                 | English only at launch · English, Turkish and French        | 02        |
| D04 | Hosting                                   | Vercel · other                                             | 30        |
| D05 | Contact form                              | Email and links only · form with a send endpoint            | 16        |
| D06 | Phone number on the site                  | Show · hide                                                 | 16        |
| D07 | Theme                                     | Follow system only · system plus a toggle                   | 05        |
| D08 | Artifact URLs and crawlable content       | Hash per artifact · separate routes · single page only      | 17        |
| D09 | Writing section with no posts             | Hide until posts exist · keep with a "coming soon" state    | 16        |
| D10 | Analytics                                 | None · privacy-friendly analytics                           | 25        |
| D11 | Project visuals                           | Generated artwork · real screenshots · none                 | 13        |
| D12 | How the site says answers are prewritten  | Wording and placement of the disclosure line                | 20        |
| D13 | Final palette and type                    | Keep mockup v2 · adjust from screenshots                    | 05        |

---

## Deferred

Not phases yet — promoted into a part above only when scoped.

- Real LLM answers through a small serverless endpoint over the same content
- Blog posts and a writing pipeline
- Extra languages, if D03 chooses English only
- Analytics dashboards, if D10 chooses none

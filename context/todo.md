# AI Chat Portfolio — Build Phases

One repository, one app. Line order is build order; the current phase is the first `- [ ]` line in the file.

Workflow per phase: `/todo spec` → `/feature load <spec>` → `/feature start` → `/feature test` → `/feature review` → `/feature complete`.

This todo file is for developer-side use. **It is also the history:** completed phases stay checked at the top in the order they were finished, and completed fixes are added there as `Fix` lines by `/feature complete`.

Phases marked **(manual)** need input only the developer can provide. `/todo spec` turns them into a checklist instead of code.

`→ needs <ID>` marks a dependency on an earlier phase or an open decision (`D01`…).

---

## Part 1 — Foundation

- [x] **Phase 01 — Scaffold Setup**: Prettier, template ESLint rules, strict TS, Vitest, boilerplate cleared, `@/` checked.
- [x] **Phase 02 — Content Schemas**: Zod schemas with localized fields and `z.infer` types for all content and intents.
- [x] **Phase 03 — Content Localization**: `portfolio.json` to localized fields; TR and FR drafted from the old site. → needs 02
- [x] **Phase 04 — Content Loader**: Loader, locale resolver and derived helpers; missing translations fail the build. → needs 03
- [x] **Phase 05 — i18n Setup**: next-intl, `[locale]` routes, `/` redirect, browser detection, cookie, `messages/`.
- [ ] **Phase 06 — Design References (manual)**: Screenshots and notes in `context/screenshots/`; settle D01, D02, D11, D13.
- [ ] **Phase 07 — Theme Setup**: Tokens, Tailwind v4 `@theme`, fonts, light and dark palettes from `theme.md`. → needs 06
- [ ] **Phase 08 — Theme Toggle**: System default, header toggle, remembered choice, applied before first paint.
- [ ] **Phase 09 — Theme Preview Route**: Internal `/dev/theme` with palette, type, spacing and states in both themes.
- [ ] **Phase 10 — UI Kit**: Chosen kit parts in `components/ui/`, restyled to the theme. → needs D01

## Part 2 — Workspace Shell

- [ ] **Phase 11 — App Shell & Header**: Locale layout, header with identity, status, CV, Contact, language and theme.
- [ ] **Phase 12 — Split Workspace Layout**: 40/60 desktop split, single-column mobile, scroll regions, breakpoint.
- [ ] **Phase 13 — Artifact Canvas**: Tabs open, switch and close, header, generating skeleton, empty state.
- [ ] **Phase 14 — Mobile Artifact Sheet**: Bottom sheet, scrim, artifact chips, focus trap, Esc and close.

## Part 3 — Artifacts

- [ ] **Phase 15 — Summary Artifact**: Hero, about, derived figures, core stack, Ask next buttons. → needs 04
- [ ] **Phase 16 — Projects Artifact**: Featured-first cards, stack pills, links, case study expand. → needs D11
- [ ] **Phase 17 — Experience Artifact**: Skills grouped by area with AI primary, work timeline with highlights.
- [ ] **Phase 18 — Credentials Artifact**: Certificates with verify links, education list.
- [ ] **Phase 19 — Contact & Writing Artifacts**: Contact card, copy email, CV download, writing list. → needs D06, D09, D14
- [ ] **Phase 20 — Show Everything View**: All sections on one page, anchors, server-rendered per locale. → needs D08

## Part 4 — Chat Engine

- [ ] **Phase 21 — Chat Reducer**: Pure workspace reducer and `useCopilot` hook skeleton, unit tested.
- [ ] **Phase 22 — Intent Matcher**: Per-locale keywords, English fallback, slash commands, fallback reply, tests.
- [ ] **Phase 23 — Chat Script (manual)**: Review intro, intents, replies and chips in EN, TR and FR in `chat.json`.
- [ ] **Phase 24 — Message Stream**: User and assistant messages, bold-only replies, artifact card, citations.
- [ ] **Phase 25 — Agent Steps & Streaming**: Step timeline, word streaming, skeleton handoff, reduced motion.
- [ ] **Phase 26 — Composer**: Input, suggestion chips, slash menu with keyboard navigation, busy lock.
- [ ] **Phase 27 — Workspace Wiring**: Intro on load, answers open artifacts, citations jump, language switch restart.

## Part 5 — Polish & Launch

- [ ] **Phase 28 — SEO & Metadata**: Per-locale metadata, hreflang, sitemap for 3 locales, robots, OG, JSON-LD.
- [ ] **Phase 29 — Motion & A11y Pass**: Reduced motion, focus order, live region, contrast in light and dark.
- [ ] **Phase 30 — System States**: Localized 404, error boundary, empty-section rules, no-JS reading path.
- [ ] **Phase 31 — Real Content (manual)**: Updated CV, photo, AI projects and skills, certificates in EN, TR, FR.
- [ ] **Phase 32 — E2E Suite**: Playwright flows: desktop and mobile, light and dark, EN, TR and FR.
- [ ] **Phase 33 — Deployment (manual)**: Host, production build, domain switch from the old site. → needs D04

---

## Open Decisions

Settle each before the phase that needs it. Update the row only when the developer confirms.

| ID  | Decision                                  | Options                                                     | Needed by |
| --- | ----------------------------------------- | ----------------------------------------------------------- | --------- |
| D01 | UI kit                                    | shadcn/ui · Base UI parts as before · bespoke only          | 10        |
| D02 | Motion                                    | CSS only · `motion` library                                 | 07        |
| D04 | Hosting                                   | Vercel · other                                             | 33        |
| D05 | Contact form                              | Email and links only · form with a send endpoint            | 19        |
| D06 | Phone number on the site                  | Show · hide                                                 | 19        |
| D08 | Artifact URLs and crawlable content       | Hash per artifact · separate routes · single page only      | 20        |
| D09 | Writing section with no posts             | Hide until posts exist · keep with a "coming soon" state    | 19        |
| D10 | Analytics                                 | None · privacy-friendly analytics                           | 28        |
| D11 | Project visuals                           | Generated artwork · real screenshots · none                 | 16        |
| D12 | How the site says answers are prewritten  | Wording and placement of the disclosure line                | 23        |
| D13 | Final palette and type                    | Keep mockup v2 · adjust from screenshots                    | 07        |
| D14 | CV per language                           | One English CV for all · a CV file per language             | 19        |

### Settled

| ID  | Decision   | Settled as                                                                                     |
| --- | ---------- | ---------------------------------------------------------------------------------------------- |
| D03 | Languages  | EN (default), TR, FR. Prefixed URLs `/en` `/tr` `/fr`; browser language detected on first visit, choice remembered |
| D07 | Theme      | Light and dark; follows the system by default, header toggle overrides and is remembered       |

---

## Deferred

Not phases yet — promoted into a part above only when scoped.

- Real LLM answers through a small serverless endpoint over the same content
- Blog posts and a writing pipeline
- Analytics dashboards, if D10 chooses none

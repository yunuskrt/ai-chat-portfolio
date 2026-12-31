# AI Chat Portfolio — Build Phases

One repository, one app. Line order is build order; the current phase is the first `- [ ]` line in the file.

Workflow per phase: `/todo spec` → `/feature load <spec>` → `/feature start` → `/feature test` → `/feature review` → `/feature complete`.

This todo file is for developer-side use. **It is also the history:** completed phases stay checked at the top in the order they were finished, and completed fixes are added there as `Fix` lines by `/feature complete`.

Phases marked **(manual)** need input only the developer can provide. `/todo spec` turns them into a checklist instead of code.

`→ needs <ID>` marks a dependency on an earlier phase, an extra feature (`E01`…) or an open decision (`D01`…).

**Extra features** are work added beyond the original plan. They sit in § Extra Features and are numbered `E01`, `E02`… in the order they are added, never renumbered. They follow the same workflow, checkbox states and line-order rules as phases; their specs are `context/features/e<NN>-<kebab-title>.md`.

---

## Part 1 — Foundation

- [x] **Phase 01 — Scaffold Setup**: Prettier, template ESLint rules, strict TS, Vitest, boilerplate cleared, `@/` checked.
- [x] **Phase 02 — Content Schemas**: Zod schemas with localized fields and `z.infer` types for all content and intents.
- [x] **Phase 03 — Content Localization**: `portfolio.json` to localized fields; TR and FR drafted from the old site. → needs 02
- [x] **Phase 04 — Content Loader**: Loader, locale resolver and derived helpers; missing translations fail the build. → needs 03
- [x] **Phase 05 — i18n Setup**: next-intl, `[locale]` routes, `/` redirect, browser detection, cookie, `messages/`.
- [x] **Phase 06 — Design References (manual)**: Screenshots and notes in `context/screenshots/`; settle D01, D02, D11, D13.
- [x] **Phase 07 — Theme Setup**: Tokens, Tailwind v4 `@theme`, Geist fonts, light and dark palettes from `theme.md`. → needs 06
- [x] **Phase 08 — Theme Toggle**: System default, header toggle, remembered choice, applied before first paint.
- [x] **Phase 09 — Theme Preview Route**: Internal `/dev/theme` with palette, type, spacing and states in both themes.
- [x] **Phase 10 — UI Kit**: Base UI parts in `components/ui/`, restyled to the theme. → needs D01

## Part 2 — Workspace Shell

- [x] **Phase 11 — App Shell & Header**: Locale layout, header with identity, status, CV, Contact, language, theme, context bar.
- [x] **Phase 12 — Split Workspace Layout**: 40/60 desktop split, single-column mobile, scroll regions, breakpoint.
- [x] **Phase 13 — Artifact Canvas**: Tabs open, switch and close, header, generating skeleton, empty state.
- [x] **Phase 14 — Mobile Artifact Sheet**: Bottom sheet, scrim, artifact chips, focus trap, Esc and close.

## Part 3 — Artifacts

- [x] **Phase 15 — Summary Artifact**: Hero, about, derived figures, core stack, Ask next buttons. → needs 04
- [x] **Fix — Summary Parts Folders**: SummaryPhoto and SummaryFigures moved into their parents' subfolders
- [x] **Phase 16 — Projects Artifact**: Featured-first cards, generated artwork, stack pills, links, case study expand. → needs D11
- [x] **Phase 17 — Experience Artifact**: Skills grouped by area with AI primary, work timeline with highlights.
- [x] **Phase 18 — Credentials Artifact**: Certificates with verify links, education list.
- [x] **Fix — Remove Writing**: Writing artifact, posts schema and blog removed from code and docs
- [x] **Phase 19 — Contact Artifact**: Contact card, copy email, CV download. → needs D06, D14
- [x] **Phase 20 — Show Everything View**: All sections in one workspace view, "On this page" anchors, no separate page. → needs D08

## Part 4 — Chat Engine

- [x] **Phase 21 — Chat Reducer**: Pure workspace reducer and `useCopilot` hook skeleton, unit tested.
- [x] **Phase 22 — Intent Matcher**: Per-locale keywords, English fallback, slash commands, fallback reply, tests.
- [x] **Phase 23 — Chat Script (manual)**: Review intro, intents, replies and chips in EN, TR and FR in `chat.json`.
- [x] **Phase 24 — Message Stream**: User and assistant messages, bold and code replies, artifact card, citations.
- [x] **Phase 25 — Agent Steps & Streaming**: Step timeline, word streaming, skeleton handoff, reduced motion.
- [x] **Phase 26 — Composer**: Input, suggestion chips, slash menu with keyboard navigation, `/` shortcut, busy lock.
- [x] **Phase 27 — Workspace Wiring**: Intro on load, answers open artifacts, citations jump, language switch restart.
- [x] **Phase 35 — Resizable Split**: Draggable chat/canvas divider, keyboard resize, width limits, panes adapt to width. → needs 27
- [x] **Phase 34 — View Toggle**: Chat-only and artifact-only views, `⌘\` shortcuts, remembered choice, wide canvas. → needs 27, 35
- [x] **Fix — Header Texts and Badges**: No copilot label, status pill or context bar; role reworded in TR, FR
- [x] **Fix — Chat View Button**: One claude.ai-style hide/show chat button replaces the header view toggle
- [x] **Fix — Settings Popover**: Language and theme move from the header to one gear settings popover
- [x] **Fix — Chat-Only Start and Assistant Avatar**: Chat only on load, no tabs; illustrated chat avatar

## Part 5 — Polish

- [x] **Phase 28 — SEO & Metadata**: Per-locale metadata, hreflang, sitemap for 3 locales, robots, OG, JSON-LD.
- [x] **Phase 29 — Motion & A11y Pass**: Reduced motion, focus order, live region, contrast in light and dark.
- [x] **Phase 30 — System States**: Localized 404, error boundary, empty-section rules, no-JS reading path.

## Extra Features

Build order: E02 → E03 → E04, then Phase 31, then E01 (it sits in Part 6 after Phase 31, since it needs the real projects), then E07 → E08 (also in Part 6), then 32, 33 and 36. E02 and E03 keep the prewritten engine; E04 turns the site into a real AI agent.

- [x] **E02 — Follow-up Chips**: Each answer ends with chips for the next questions, from `chat.json`, in EN, TR, FR.
- [x] **E03 — More Slash Commands**: `/help` lists the commands, `/theme system|light|dark`, `/lang en|tr|fr`.
- [x] **E04 — Real LLM Mode**: A model answers from `src/content/` through one serverless endpoint. → needs D15, D16, D17, D18
- [x] **Fix — Education-Only Credentials**: Credentials reads Education and /certs hides until a certificate
- [x] **E06 — Credentials Showcase**: Certificates and badges from PDFs, with an image, purpose and skills, in Credentials and chat.
- [x] **Fix — Credential Image Preview**: Clicking a credential image opens it large in a preview dialog

## Part 6 — Launch

- [x] **Phase 31 — Real Content (manual)**: Updated CV, photo and avatar, project artwork, AI projects and skills, certificates in EN, TR, FR.
- [x] **E05 — Topic Answers**: A typed question about a topic cites related projects, roles, skills, certificates and badges across sections.
- [x] **Fix — CV v2 Content**: New CV, six vibe templates, Lineup Play and API links, LinkedIn, skills
- [x] **E01 — Project Questions**: "Tell me about X" opens Projects at that project's card and highlights it. → needs 31
- [x] **Fix — Chat-First Answers**: Answers end with a small See more link and named tags, not a card
- [x] **Fix — Scanner Bugs**: Frozen chat on Back, steps block, Shift+Tab and Upstash address fixed
- [x] **E07 — Site Icon**: Own favicon and Apple touch icon in the site's style, replacing the Next.js default.
- [x] **E08 — Observability**: Chat outcome log, server error alerts by email (Sentry), Speed Insights; no visitor text or IP.
- [x] **Phase 32 — E2E Suite**: Playwright flows: desktop and mobile, light and dark, EN, TR and FR, E01–E04 (model mocked).
- [x] **Fix — Phone Number Removal**: Phone number removed from the public content file; the CV keeps it
- [ ] **Phase 33 — Deployment (manual)**: Vercel production on `yunuskerestecioglu.ai`, site URL and live link, keys and limits, uptime check, Search Console. → needs D04, D19, E04, E08
- [ ] **Phase 36 — Old Domain Removal (manual)**: `yunuskerestecioglu.com` and its old site removed once `.ai` is live and checked. → needs 33, D19

---

## Open Decisions

Settle each before the phase that needs it. Update the row only when the developer confirms.

Nothing open at the moment.

### Settled

| ID  | Decision   | Settled as                                                                                     |
| --- | ---------- | ---------------------------------------------------------------------------------------------- |
| D03 | Languages  | EN (default), TR, FR. Prefixed URLs `/en` `/tr` `/fr`; browser language detected on first visit, choice remembered |
| D07 | Theme      | Light and dark; follows the system by default, the Appearance control in the settings popover overrides and is remembered (Fix — Settings Popover) |
| D01 | UI kit     | Base UI parts, restyled to the tokens; chat stream, agent steps, canvas and sheet stay bespoke |
| D02 | Motion     | CSS only: keyframes and transitions from the tokens, each with a reduced-motion path           |
| D09 | Writing and blog | Removed: no blog, no posts, no `/blog`, no Writing tab or section |
| D11 | Project visuals | Generated artwork: line illustrations in the design's style, one per project, decorative  |
| D13 | Palette and type | Claude Design v1 (`context/docs/design-tokens.css`): paper/graphite, ember accent, Geist + Geist Mono; 12px text floor |
| D05 | Contact form | Email and links only (copy email, mailto, profile links, CV); no form or send endpoint |
| D06 | Phone number on the site | Hidden: no page, chat answer or content file has the number. Only the CV shows it (Fix — Phone Number Removal) |
| D14 | CV per language | One English CV (`/cv.pdf`) for every language; per-language files can be added later with no code change |
| D12 | How the site says answers are prewritten | Removed (Phase 23): no disclosure line anywhere, no mention of prewritten answers or models. The context bar ("Knowledge base loaded") was later removed at every width (Fix — Header Texts and Badges). Superseded by D18 for model answers (E04c) |
| D04 | Hosting | Vercel, with the developer's custom domain; deployment itself in Phase 33 (Phase 28a) |
| D10 | Analytics | Privacy-friendly: Vercel Web Analytics, cookieless, no consent banner (Phase 28a) |
| D08 | Artifact URLs and crawlable content | Hash per artifact (`/en#projects`, opened in Phase 27); no separate pages and no Everything page. Every section is in the server HTML in each language, in a hidden Everything copy (Phase 28b) |
| D15 | LLM provider and model | OpenAI `gpt-6-luna` in development and production. Two OpenAI projects with their own keys: dev with data sharing on (free daily tokens, Build tier after a $5 credit), prod with sharing off. No mock in development: it tests the real model |
| D16 | Prewritten answers in LLM mode | Hybrid with fallback: typed questions go to the model; chips, follow-ups, Ask next and slash commands stay prewritten. A failed or limited model answer becomes the matcher's answer, with a short notice (E04c) |
| D17 | Cost and abuse limits | Per hashed IP: 10 a minute and 40 a day; 1000 a day for the whole site; messages up to 500 characters, 10 turns of history. Counters in Upstash Redis, refused when the store is down (E04b) |
| D18 | Saying answers come from a model (revisits D12) | A short note under the composer: answers are generated by AI from this portfolio and can be wrong (E04c) |
| D19 | Domain | `yunuskerestecioglu.ai` is the site's only address, set up in Phase 33. `yunuskerestecioglu.com` is removed in the final phase (36), after `.ai` is live |

---

## Deferred

Not phases yet — promoted into a part or § Extra Features only when scoped.

- Nothing at the moment. Real LLM answers were promoted to E04.

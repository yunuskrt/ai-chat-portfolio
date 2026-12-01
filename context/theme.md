## AI Chat Portfolio — Theme and Screen States

🎨 **How the workspace looks, and how every screen behaves.**

---

## 📌 Scope and Status

- **§ Look** records the direction agreed from the interactive mockup (AI copilot workspace, v2). It is **provisional**: reference screenshots in `context/screenshots/` (Phase 06) may change it, and the final palette and type are open decision **D13**.
- **§ Rules** and **§ States** are a behaviour reference. They hold whatever the final look is.
- Where this file and a screenshot note disagree, ask which wins.
- **Design references:** `context/docs/mockup-v2-ai-copilot.html` (polished mockup, the visual base) and `context/docs/wireframe-ai-copilot.html` (original wireframe: screen states and sections). Open them in a browser when specifying or building UI. They are a base, not a strict spec. Precedence: `context/screenshots/` and `screenshots/notes.md` > this file > the mockup > the wireframe. Their placeholder content (names, jobs, projects) is never used; content comes from `src/content/`.

Design references, highest priority first:
1. `context/screenshots/notes.md` (decisions)
2. This file and `context/project-overview.md` (behaviour, data, routing)
3. Claude Design: `context/docs/design-handoff.md`, `context/docs/design-tokens.css`, `context/screenshots/claude-design/`
4. `context/docs/mockup-v2-ai-copilot.html` and `wireframe-ai-copilot.html` (superseded where they differ)

---

## 🎨 Look (provisional, mockup v2)

### Colour

| Role            | Light        | Dark         | Use                                              |
| --------------- | ------------ | ------------ | ------------------------------------------------ |
| Ground (canvas) | `#e6f2f6` ice | `#071d26`    | Artifact canvas, sheet background                |
| Pane            | `#ffffff`    | `#0a2733`    | Chat pane, header                                |
| Card            | `#ffffff`    | `#0d3140`    | Section cards                                    |
| Ink             | `#06222e`    | `#e2f1f6`    | Text, user bubbles, primary buttons              |
| Muted text      | `#4b6772`    | `#8fb1bc`    | Secondary text, file names                       |
| Line            | `#d2e4ea`    | `#184252`    | Borders, dividers                                |
| Soft            | `#f2f8fa`    | `#0b2c39`    | Chips, step block, pills                         |
| Accent          | `#ff2e7e`    | `#ff2e7e`    | Agent activity, send button, primary skill group, focus ring |
| Accent text     | `#c8105a`    | `#ff6fa6`    | Accent used as text (contrast-safe)              |
| Hero band       | `#06222e`    | `#06222e`    | Summary hero and contact call-to-action          |
| Online          | `#22c58b`    | `#22c58b`    | Status dot, completed step check                 |

One dominant (ink/ice), one accent (pink). Accent marks agent activity and AI-primary content only.

### Type

- **Space Grotesk** (500/700): names, titles, figures.
- **Inter** (400/500/600): body and UI.
- **JetBrains Mono** (400/500): agent steps, file names, tabs, citations, slash commands.
- Body 15–16px; nothing below 12px. Titles tight (line-height ≈ 1.05).

### Layout

- **Desktop (≥ 761px workspace width):** header across the top; chat pane **40%**, artifact canvas **60%**; each scrolls on its own. Canvas content max ≈ 800px, centred.
- **Mobile (≤ 760px):** header, full-height chat, composer pinned at the bottom; artifacts in a bottom sheet (~88% height).
- The breakpoint is measured on the workspace container (container query), so a phone-sized preview behaves like a phone.
- Section cards: rounded (~16px), 1px line border, no heavy shadows. Hero and contact CTA use the dark hero band.
- Header (desktop): avatar with online dot, name, "Portfolio copilot · role", then Show everything, Contact, language switcher (EN · TR · FR), theme toggle, CV (primary).
- Header (mobile): CV stays visible. Language and theme controls stay reachable from the header; their exact placement (inline icons or a small menu) comes from the Phase 06 references.

### Motion

- One purposeful motion: the agent at work (step spinners, streaming caret, skeleton shimmer, sheet slide).
- Step interval ≈ 260–520ms, word interval ≈ 28ms, sheet slide ≈ 300ms. Exact values are named constants, tuned in Phase 25.
- Citation jump: scroll to the section, then a short accent ring highlight.
- Reduced motion: everything appears in its final state, no shimmer, no caret, no slide.

---

## ⚖️ Rules

These hold in any final design.

- **The agent is visibly working, never stalled.** Every running step has a spinner; a finished one shows a check and a duration.
- **One answer at a time.** While an answer runs, chips, send and slash commands are disabled and look it.
- **Reading never waits on motion.** Reduced motion, or a citation click, shows content at once.
- **The user always knows where content opened.** Desktop: a canvas tab. Mobile: an artifact card with "Open ↑".
- **Honest about how it works.** A visible line says answers come from a prewritten knowledge base (wording: D12).
- **Light and dark read equally well**; accent-as-text uses the contrast-safe shade.
- **No theme flash.** The stored theme (or the system one) is on the page before it paints.
- **Text never assumes English length.** Turkish and French labels can be 30–40% longer; chips and buttons wrap or truncate, never overflow.
- **The current language is always visible** in the switcher, labelled by its code (EN · TR · FR) and announced by its name to screen readers.

---

## 🔀 States

### Initial load

- Intro message from the assistant.
- Desktop: the Summary artifact is open in the canvas as the first tab. Mobile: the intro answer shows its Summary card; no sheet opens.
- Composer ready, chips visible.

### Answer running

1. User message appears; assistant message starts with the steps block open ("Working…").
2. Desktop canvas shows a "generating…" tab with skeleton cards.
3. Steps complete one by one.
4. Reply streams word by word with a caret.
5. Done: steps collapse to "Used N tools · X.Xs", artifact card and citation chips appear, canvas shows the artifact.

### Fallback

- Input matched no intent: user message, then a short reply saying the assistant only answers from the portfolio, pointing to chips and `/`. No steps, no artifact.

### Slash menu

- Opens when input starts with `/`, filters as you type, first item highlighted. ↑ ↓ move, Enter runs, Esc closes. `/cv` downloads the CV without a chat answer.

### Canvas tabs

- Opening an artifact already in tabs activates it (no duplicate). Closing the active tab activates the last tab. No tabs: an empty state inviting a question.

### Mobile sheet

- Opens from an artifact card or a citation. Shows title, file name, Close, chips for other opened artifacts. Scrim tap, Close or Esc closes it; focus returns to the card.

### Show everything

- Every section on one page in the canvas (desktop) or sheet (mobile), in the order: summary, about, skills, projects, experience, certificates, education, writing, contact.

### Contact actions

- Copy email: success toast; if the clipboard is refused, show the address so it can be copied by hand.
- CV: downloads the PDF from `public/`.
- External links open in a new tab.

### Theme toggle

- Three states: system (default), light, dark. The icon shows the theme in effect; the accessible label names the next action ("Switch to dark theme").
- Changing it updates the page at once, with no reload, and is remembered on the device. Choosing system again follows the device live (including changes while the page is open).

### Language switch

- First visit to `/`: detected language, or English. Later visits: the remembered language.
- Picking a language goes to the same page under the new prefix and restarts the workspace there: new intro, Summary open, conversation not carried over.
- Typed messages are matched against the current language's keywords, then English.

### Empty content

- A section whose list is empty follows D09 (writing) or is hidden with its chip and slash command.

## AI Chat Portfolio — Theme and Screen States

🎨 **How the workspace looks, and how every screen behaves.**

---

## 📌 Scope and Status

- **§ Look** records Claude Design v1, settled as **D13** in Phase 06. Its source is `context/docs/design-tokens.css` and `context/docs/design-handoff.md`; Phase 07 builds the tokens from them.
- **§ Rules** and **§ States** are a behaviour reference.
- Where this file and a screenshot note disagree, ask which wins.
- Placeholder content in any reference (names, jobs, projects, counts) is never used; content comes from `src/content/`.

Design references, highest priority first:

1. `context/screenshots/notes.md` (decisions)
2. This file and `context/project-overview.md` (behaviour, data, routing)
3. Claude Design: `context/docs/design-handoff.md`, `context/docs/design-tokens.css`, `context/screenshots/claude-design/`
4. `context/docs/mockup-v2-ai-copilot.html` and `wireframe-ai-copilot.html` (superseded where they differ)

---

## 🎨 Look (Claude Design v1)

### Colour

| Role          | Light     | Dark      | Use                                                        |
| ------------- | --------- | --------- | ---------------------------------------------------------- |
| Ground        | `#F6F5F2` | `#121211` | App and canvas background                                  |
| Pane          | `#FFFFFF` | `#1A1A19` | Header, chat pane, inputs                                  |
| Card          | `#FFFFFF` | `#20201E` | Artifact sections, popovers                                |
| Soft          | `#F0EFEA` | `#272725` | Pills, user bubble                                         |
| Line          | `#E4E2DC` | `#31312E` | Hairlines                                                  |
| Line strong   | `#CFCCC4` | `#46453F` | Secondary-button border, sheet grabber                     |
| Ink           | `#1B1A18` | `#ECEBE6` | Text, every primary button                                 |
| Muted         | `#6B6862` | `#A3A19A` | Secondary text, file names                                 |
| Accent        | `#C2410C` | `#F26B3A` | Agent activity, send button, focus ring, AI chip marker    |
| Accent text   | `#B33B0B` | `#FF8A5C` | Accent used as text (contrast-safe)                        |
| Accent soft   | `#FBEDE6` | `#3A2117` | AI tags, AI skill row tint, citation ring                  |
| On accent     | `#FFFFFF` | `#1A0D07` | Text and icons on accent                                   |
| Success       | `#1A7F4B` | `#4CC38A` | Online dot, finished step check                            |
| Success text  | `#177544` | `#4CC38A` | Success used as text: "Now", "Copied" (contrast-safe)      |
| Success soft  | `#E6F3EB` | `#173022` | Status pill background                                     |
| Scrim         | ink 42%   | black 58% | Behind the sheet and popovers                              |

Paper and graphite neutrals with one ember accent. The accent means only "the agent is working", "focus" or "AI": ink fills every primary button, and the accent fills only the send button. Shadows have three levels (`shadow-1` to `shadow-3`) and stay light; hairlines do most of the separation.

### Type

- **Geist** (400/500/600): names, titles, figures, body and UI.
- **Geist Mono** (400/500): agent steps, file names, tabs, slash commands, stack tags.
- Both through `next/font` with the `latin-ext` subset (Turkish and French characters).
- Scale: 12 (captions, mono, badges) · 13 (meta, chips, tabs) · 14 (buttons, rows) · **15 (chat and body)** · 16 (role titles) · 18 (section titles) · 20 (artifact headings) · 24 (contact heading) · 38 hero name (30 on mobile).
- **Nothing below 12px.** The design's 11px badge size is raised to 12px (C10).
- Hero line-height 1.06 with −0.028em tracking; other titles tight (−0.012 to −0.02em).

### Shape

- Radii: 6 (pills, kbd, stack tags) · 8 (collapsed steps, small buttons) · 10 (buttons, tabs, icons) · 12 (step block, rows, menus) · 16 (section cards, composer) · 18 (hero, contact, user bubble) · 22 (sheet top corners).
- Spacing on a 4px base.

### Layout

- **Shell:** `100dvh`; the page never scrolls, the message list and the artifact body scroll on their own.
- **Breakpoints**, measured on the shell with a container query so an embedded preview behaves the same:
  - below 760: mobile layout, 44px touch targets, chips in one row that scrolls sideways
  - 760: split workspace starts
  - 1024: Show everything and Contact appear as header text buttons; from 760 to 1023 they sit in a `…` menu
  - 1536: nothing new; the canvas content stays at 760px
- **Desktop:** chat pane **40% by default**, at least 340px; canvas at least 420px; a draggable divider between them (Phase 35, see § States). Canvas content is capped at **760px**, centred, with 28/32px padding; sections stack with 16px gaps. A wide chat keeps its messages and composer in a centred 760px column.
- **Divider:** a 1px line hairline; 2px line strong on hover and while dragging; the accent focus ring on keyboard focus. Hit area 8px on fine pointers, 44px on coarse pointers.
- **Chat:** on desktop a 44px top row, aligned with the canvas tab row, holds the Hide chat button at its left and the settings gear at its right. Messages are bottom-anchored; a new answer scrolls the list to its start, so the steps are seen first. The composer is pinned at the bottom: (slash menu overlay) → chips → input.
- **AI note (D18):** one muted 12px line under the composer and the floating composer: answers are generated by AI from this portfolio and can be wrong. Under the floating composer it sits on a ground-coloured pill, so it reads over the canvas. It replaces D12's "no disclosure line".
- **Mobile:** header, full-height chat, composer pinned at the bottom; artifacts in a bottom sheet (88% height). The Summary does not open by itself.
- Left-aligned everywhere, empty states included. Only the 760px reading columns and the toast are centred.
- **Cards:** section cards with a 16px radius, a 1px line border and at most `shadow-1`. The Summary hero and the contact block are ordinary light cards (18px radius), not dark bands.
- **Skills:** labelled rows split by hairlines; the AI row is tinted with accent soft. **Figures:** one row split by hairlines, derived from content.
- **Project cards:** a visual slot with the project's generated line artwork (D11); a card without artwork shows no slot.
- **Credential cards:** the certificate or badge image on a soft panel at the top (a certificate page fills the width, a badge stays a small square), then name, issuer and year, the purpose, skill pills and View PDF and Verify; two per row once the section card is wide. Clicking the image opens it large in a preview dialog (name, issuer and year under it; Close, Esc or the scrim close it), on top of the sheet on mobile. A missing image hides its panel.
- **Header (desktop, 60px, pane, 1px bottom line):** avatar (34px profile photo, radius 10, online dot), name and role; then Show everything and Contact (or `…`) and Download CV. Language and appearance live in the settings popover, not the header. CV is the only filled button in the header.
- **Header (mobile):** avatar, name (truncates first), CV (44px) and one settings (gear) button. Its popover holds Appearance, Language, Show everything and Contact (M09).
- **Settings popover:** a gear opens it (tooltip and name "Settings"). Rows in claude.ai style, label left and control right, split by hairlines: Appearance (System · Light · Dark icons) and Language (a dropdown of language names). It sits at the right of the chat top row, at the right end of the canvas tab row while the chat is hidden, and in the header on mobile.
- **Avatar:** the header shows the profile photo through `next/image` (34px, radius 10). Assistant messages show an illustrated avatar (`chat.json` `avatar`, a transparent PNG) in a 26px circle on accent soft with a 1px line ring, which reads in both themes. Initials only if the image fails.
- **Site icon:** a bold "Y" with a short typing cursor at its right, like the streaming caret (E07). Ink tile, warm white letter and ember cursor; on a dark browser theme the tile turns light and the letter ink. `src/app/icon.svg` is the source; `favicon.ico` and `apple-icon.png` are exports in the light colours, the last one a full square.

### Motion

- One purposeful motion: the agent at work (step spinner, streaming caret, skeleton shimmer, citation ring, sheet slide, toast).
- Durations: 160ms (check pop, tab appear, hover) · 200ms (steps collapse, scrim, toast) · 320ms (sheet slide) · 1200ms (citation ring fade) · 2400ms (toast hold). Easing `cubic-bezier(0.2, 0.8, 0.2, 1)` for entrances, `cubic-bezier(0.4, 0, 0.2, 1)` otherwise.
- Loops: spinner 800ms, caret blink 1000ms, shimmer 1400ms.
- Script timings: step dwell 250–500ms each, word interval 28ms with a reply capped at about 1.6s, fallback after about 300ms. Named constants, tuned in Phase 25.
- Citation jump: scroll to the section, then the accent ring fades out.
- Credential preview: a dialog entrance (200ms fade and scale), instant with reduced motion.
- View toggle (Phase 34): pane width 240ms ease-out, content fades in after 80ms.
- Split divider (Phase 35): no motion; the panes follow the pointer, and snap, collapse and reset are instant.
- Reduced motion: everything appears in its final state, no shimmer, no caret, no slide, instant view swap.

### Accessibility

- AA text contrast in both themes: muted 5.1:1 light and 6.7:1 dark; accent text 5.4:1 and 7.8:1.
- Focus ring: 2px accent outline with a 2px offset on everything focusable.
- Touch targets 44px on coarse pointers; 34–40px on desktop pointers.
- Status is always text and colour ("Now", "Copied").

---

## ⚖️ Rules

These hold in any final design.

- **The agent is visibly working, never stalled.** Every running step has a spinner; a finished one shows a check and a duration.
- **One answer at a time.** While an answer runs, chips, send and slash commands are disabled and look it.
- **Reading never waits on motion.** Reduced motion, or a citation click, shows content at once.
- **The user always knows where content opened.** Desktop: a canvas tab. Mobile: the See more row under the answer, which opens the sheet.
- **Honest in what it says.** Answers come only from the content and never invent (Hard Constraint 3). The AI note under the composer says typed answers are generated by AI (D18).
- **CV and Contact are one tap away.** CV is in the header at every width. Contact is a header button from 1024px, and at every width the Contact suggestion chip and `/contact` reach it in one tap (C9).
- **Light and dark read equally well**; accent-as-text uses the contrast-safe shade.
- **No theme flash.** The stored theme (or the system one) is on the page before it paints.
- **Text never assumes English length.** Turkish and French labels can be 30–40% longer; chips and buttons wrap or truncate with an ellipsis (the full label stays the accessible name), never overflow.
- **The current language is shown by its name** (English · Türkçe · Français) in the settings popover's language dropdown, and announced by it.

---

## 🔀 States

### Initial load

- Intro message from the assistant.
- Desktop: chat only, with no tab open; the canvas is empty until the visitor opens something. At every width the intro shows a "See more in Summary" link; no sheet opens.
- Composer ready, chips visible.

### Answer running

1. User message appears; composer, chips, `/` and send disable; the assistant message starts with the steps block open ("Working… n of N"; a model answer shows "Working…" alone, as its step count is unknown).
2. Desktop canvas shows a "generating…" tab with skeleton cards. A model answer shows it when the model picks its artifact.
3. Steps complete one by one. A model answer's steps arrive live: each spins until its tool finishes, then shows its measured duration.
4. Reply streams word by word with an accent caret; a model reply grows as its text arrives.
5. Done: steps collapse to "Used N tools · X.Xs", the See more row (link and tags) appears if the answer has an artifact, then the follow-up chips (E02), canvas shows the artifact, composer re-enables. The previous answer's follow-up chips went away when this answer started. A model answer about one item (E01) opens the canvas at that card with the citation ring, when the canvas shows; in chat only its See more link opens at the card.

Leaving the page (a language switch) finishes the running answer at once, so Back never shows a frozen chat. A model answer cut off this way becomes the matcher's answer, as when it fails.

### Fallback

- Input matched no intent: user message, then a short reply saying the assistant only answers from the portfolio, pointing to chips and `/`. No steps, no artifact, canvas unchanged.
- A model answer that fails or hits a limit, at any point, becomes the matcher's answer for the same question (an intent, or the reply above). It starts with one muted 12px notice line ("Live AI answers are paused right now…") above its steps and then plays as a prewritten answer; its generating tab is replaced by the matcher's artifact, or closed. No error text is shown.

### Slash menu

- Opens when input starts with `/`, filters as you type, first item highlighted. ↑ ↓ move, Enter runs, Esc closes. `/cv` downloads the CV without a chat answer.
- `/theme` and `/lang` take one argument, and each value is its own row (`/theme dark`, `/lang tr`); the menu stays open after the space, so `/theme d` narrows to `/theme dark`. The current language has no `/lang` row (E03).
- `/theme` changes the appearance at once with no chat answer; `/lang` restarts the workspace in that language, as the dropdown does; `/help` answers with the list of every command as clickable rows, disabled while an answer runs.
- `/` pressed anywhere outside a text field focuses the composer (C7).

### Canvas tabs

- Opening an artifact already in tabs activates it (no duplicate). Closing the active tab activates the last tab. No tabs: an empty state inviting a question and listing the files already seen, to reopen.

### Citations

- Citations are tags after the See more link, named by item (project title, company, certificate or badge name) or by translated section name. The link is small accent text and the tags are quiet, so the reply leads.
- A citation tag scrolls its artifact to the anchored section and shows the accent ring once. It does not expand a case study (C6).
- A model answer's tags may cite other views than the one it opened (E05): a tag opens its own view (canvas tab or sheet), then jumps.

### Resizing the split

- Desktop only. Dragging the divider resizes chat and canvas between their minimums (340px and 420px); past a minimum the divider holds, then that pane collapses and the other takes the full row. Dragging back reopens it at its minimum.
- Double-click or Enter resets to 40/60. ← → resize, Home and End go to the minimums; the divider announces "40% chat", "Chat hidden" or "Artifacts hidden".
- A hidden canvas reopens on an explicit open (See more link, citation, hash, header shortcut), not when an answer finishes; `/` reopens a hidden chat and focuses the composer.
- Every visit starts at 40/60.

### View toggle

- Desktop only. There is one chat button (lucide `PanelLeft`, `⌘\`). It is an action button with no `aria-pressed`, and its tooltip and accessible name are "Hide chat" or "Show chat":
  - Hide chat: at the left of the chat top row. From both views it leaves only the artifacts; from chat only it swaps to artifact only
  - Show chat: at the left end of the canvas tab row, only while the chat is hidden (also on an empty canvas). It returns to both views
- The canvas has no button: `⌘⇧\` hides it and returns it, and it never hides when it is the only pane on.
- Focus never drops: hiding the chat moves focus from the chat to Show chat, and Show chat hands it to Hide chat. `⌘⇧\` moves focus from a hiding canvas to the composer.
- The view is the split's collapsed pane: chat only = canvas collapsed, artifact only = chat collapsed. A drag past a minimum changes the view the same way.
- The view is not remembered: every visit starts chat only, and the width starts at 40/60 whenever both panes show.
- A toggle eases the panes over 240ms and fades the shown content in after 80ms. Drag, explicit opens and load are instant; reduced motion swaps at once.
- An answer running when a pane hides keeps running; nothing reopens on its own.

### Mobile sheet

- Opens from an answer's See more link or a citation tag. A model answer about one item (E01) opens it at that card, with the ring. Shows title, file name, Close, chips for other opened artifacts. Scrim tap, Close or Esc closes it; focus returns to the link or tag that opened it, or to the gear when it was opened from the settings.

### Show everything

- Every section on one page in the canvas (desktop) or sheet (mobile), in the order: summary, about, skills, projects, experience, certificates, badges, education, contact.

### Contact actions

- Copy email: success toast; if the clipboard is refused, show the address so it can be copied by hand.
- CV: downloads the PDF from `public/`.
- External links open in a new tab.

### Theme toggle

- Three segmented icon buttons: System (default), Light, Dark, each with `aria-pressed` and an accessible name. They are the Appearance row of the settings popover at every width (C13).
- Changing it updates the page at once, with no reload, and is remembered on the device. Choosing System again follows the device live (including changes while the page is open).

### Language switch

- First visit to `/`: detected language, or English. Later visits: the remembered language.
- Picking a language in the settings popover's dropdown closes the popover and goes to the same page under the new prefix and restarts the workspace there: new intro, chat only, conversation not carried over (C12).
- Typed messages are matched against the current language's keywords, then English.

### Empty content

- A section whose list is empty is hidden with its chip, its slash command, its tab and its place in Show everything.
- The Credentials title follows what exists, everywhere (canvas header, sheet, slash descriptions, Show everything nav): "Education" with no certificate or badge, "Certificates and education", "Badges and education", or "Certificates, badges and education". The Show everything nav and the See more link read "Credentials" once either exists.
- `/certs` shows only while a certificate exists; `/badges` and the Badges chip only while a badge exists. The first entry brings each back.

# Design Handoff — Claude Design v1 (1 Dec 2026)

Transcribed from the Claude Design handoff note. Screens are in `context/screenshots/claude-design/`, tokens in `context/docs/design-tokens.css`. Where this file and the project spec disagree, see `context/screenshots/notes.md` § Conflicts — the project spec wins unless the developer decides otherwise.

## Layout rules

- Two panes inside a `100dvh` app shell: chat 40% (min 340px, max 600px) and canvas 60%. The page itself never scrolls; the message list and the artifact body scroll on their own.
- Messages are bottom-anchored. A new answer scrolls the list to its start, not its end, so the steps are seen first.
- Canvas content is capped at 760px and centred inside the pane, with 28/32px padding. Artifact sections stack with 16px gaps.
- The composer is pinned to the bottom of the chat pane. Order: (slash menu overlay) → chips → input → hint line.
- Mobile (< 760px): the chat fills the screen; artifacts open in an 88% bottom sheet. Summary does not open by itself.
- Left-aligned everywhere, empty states included. Only the 760px reading columns (canvas content, chat-only view) and the toast are centred.

## View toggles · Chat / Artifact

- Two icon buttons in the header (desktop): Chat view `⌘\` and Artifact view `⌘⇧\`. At least one stays on: the last one left is aria-disabled. The choice persists in `localStorage`.
- **Both** (default): 40/60 split as above.
- **Chat only** (D14 screen): the chat pane takes the full width, but messages, chips and composer stay in a centred 760px column (`padding-inline: max(20px, (100% − 760px) / 2)`). The latest artifact is shown inline as a 360px live preview with a fade, "Show all of projects.tsx" and "Open in artifact view"; older artifact cards stay compact.
- **Artifact only** (D15, D16 screens): the canvas is full width and its content widens from 760 to 1120px and reflows to a 2-column grid. Projects: AI pair, then Lineup as a full-width horizontal feature, then Watchlist Picker + Diplomatic Interactions. Summary: bigger hero (48px name, 168px photo), About beside Core stack. Credentials: Certificates beside Education. A floating composer (max 660px) stays at the bottom; sending from it reopens chat view with the answer.
- A new answer while chat is hidden still runs normally; the generating tab appears on the canvas and the reply waits in the chat.
- Motion: pane width 240ms ease-out, content fades in after 80ms. Reduced motion: instant swap. Below 760px there is no toggle (mobile is already one view at a time).

## Breakpoints

- `base` 0–759: mobile layout · 44px targets · chips scroll sideways
- `md` 760: split workspace starts (use a container query on the shell, so an embedded preview behaves the same)
- `lg` 1024: Show everything and Contact appear as text buttons; below that they move into a `…` menu
- `2xl` 1536: nothing new; the canvas stays at 760px and the chat pane stops growing at 600px

## Answer sequence

- Submit → user message appears → composer, chips, `/` and send disable → a "generating…" tab with skeletons opens (desktop).
- Steps appear one at a time: spinner, then a check and a duration (250–500ms each). Header shows "Working… n of N".
- The reply streams word by word (28ms per word, capped at ~1.6s) with an accent caret; then the steps collapse to "Used N tools · 1.4s".
- The artifact replaces the skeleton tab; the artifact card and citation chips appear under the reply; the composer re-enables.
- Unmatched input → fallback reply in about 300ms: no steps, no artifact, canvas unchanged, three inline suggestions.
- Reduced motion: everything above renders in one step, already collapsed.

## Accessibility

- AA text contrast in both themes (muted 5.1:1 light / 6.7:1 dark; accent-as-text 5.4:1 / 7.8:1). Status is always text + colour: "Now", "Open to…", "Copied", "placeholder".
- Focus ring: 2px accent outline, 2px offset, on everything focusable.
- Keyboard: `/` focuses the composer from anywhere; slash menu = combobox + listbox (↑↓ ↵ Tab Esc); tabs = tablist (←→, Delete closes); sheet = modal dialog with focus trap and return.
- Touch targets 44px on coarse pointers (chips, buttons, rows, citation hit areas). Desktop pointer sizes are 34–40px.
- The message list is `aria-live="polite"` and announces finished replies only. Steps carry aria-labels for their state.

## Languages

- EN default at `/`, TR at `/tr`, FR at `/fr` with hreflang. Prewritten answers live per locale; keyword matching runs on the locale's own list. *(Conflicts with the project spec: see notes.md.)*
- Never translated: slash commands, file names, step function names and arguments, citation anchors, stack names.
- Long labels: buttons and chips use `max-width: 100%` + ellipsis; chip rows wrap on desktop and scroll on mobile. D12 and M09 show Turkish at full length (the status pill and placeholder are the longest strings).
- French has not been drawn; it fits the same budget as Turkish. Test strings: "Afficher tout", "Télécharger le CV", "Ouvert aux postes en ingénierie IA".

## Build map · Next.js + Tailwind v4

| Component | Props / source |
| --- | --- |
| `<Workspace>` | Client component. Holds messages, tabs, active artifact, busy flag. Container query at 760px switches split ↔ sheet. |
| `<Header>` | locale, theme; LanguageSwitcher, ThemeToggle, CV link |
| `<ChatMessage>` | role, steps[], reply (markdown-lite: `**bold**`, `` `code` ``), artifact?, citations[], chips[]. Assistant avatar = profile photo via `next/image` (26px, radius 8, object-fit cover; header 34px, radius 10); the YK monogram is only the fallback if the image fails. |
| `<ViewToggle>` | views: both \| chat \| artifact; drives the shell grid and Artifact's wide prop |
| `<StepsBlock>` `<StepRow>` | steps[{ fn, arg, status, ms }], collapsed |
| `<Composer>` `<SlashMenu>` | busy, onSubmit(text); slash commands from a static list |
| `<Canvas>` `<CanvasTab>` | tabs[], active, generating |
| `<Artifact kind>` | summary \| projects \| experience \| credentials \| writing \| contact \| everything — server components rendering content JSON |
| `<BottomSheet>` | open, artifact, openedArtifacts[] |
| `content/{locale}/answers.json` | intent → { keywords[], steps[], reply, artifact, citations[] }; fallback reply per locale *(conflicts with the project data model: see notes.md)* |

## Differences from mockup v2

| Mockup v2 | This design | Why |
| --- | --- | --- |
| Ice/navy ground, hot pink accent, pink radial glow on a dark hero | Paper and graphite neutrals, one ember accent (#C2410C / #F26B3A); hero is a normal light card | Calm agent-app feel, no neon; one accent that only means "the agent is working" or "focus" |
| Space Grotesk + Inter + JetBrains Mono | Geist + Geist Mono | One family reads like a shipped product, ships with `next/font`, latin-ext covers Turkish and French |
| Primary buttons in ink and pink | Ink for every primary button; accent fill only on send | Accent stays tied to agent activity; ink passes AA in both themes |
| Skills as bordered tile grid | Skills as labelled rows with hairlines; AI row tinted | Avoids generic tile grids; rows scan faster |
| Metrics as three tiles | Stats in one row split by hairlines, all derived from content | Same reason; no invented numbers |
| No language or theme controls | EN · TR · FR links + System / Light / Dark in the header; one popover on mobile | Requirement; on mobile a single 44px button keeps the header to name + CV |
| Hint line only on desktop | "Prewritten" line visible on both: under the composer (desktop), in the context bar (mobile) | The honesty line has to be visible on every screen |
| Writing chip always shown | Hidden while there are 0 posts; `/blog` opens an empty state | Avoids a dead end on the first screen |
| Citation jumps flash a ring | Citation also opens the cited project's case study and labels it "#lineup · cited" | Shows the answer's evidence, not just its location |
| Close-all left a bare "No artifact open" | Empty state lists recent files to reopen | The canvas never becomes a dead end |
| Avatar initials | Initials stay in chrome; the real photo sits in the summary hero | Small avatars stay crisp; the photo goes where it is big enough to matter |

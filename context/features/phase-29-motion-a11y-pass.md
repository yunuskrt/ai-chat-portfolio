# Phase 29 — Motion & A11y Pass

## Status

Completed

## Goals

- **Contrast helper** `src/lib/theme/contrast.ts`: pure WCAG 2 helpers with no DOM. `contrastRatio(foreground, background)` takes hex colours. `blend(foreground, background, alpha)` gives the colour actually seen for text drawn with opacity. `readThemeTokens(css)` returns the `--yk-*` hex values of the light `:root` block and its `@variant dark` block from `globals.css` text
- **Contrast test** `src/lib/theme/contrast.test.ts`: reads `src/app/globals.css` with `fs`, then checks every text and background pair the UI uses in **both themes**. Normal text needs ≥ 4.5:1 and the focus ring against ground and pane needs ≥ 3:1. Pairs, as `text on background`:
  - ink on ground, pane, card, soft
  - muted on ground, pane, card, soft
  - accent-text on pane, soft, accent-soft
  - on-accent on accent; pane on ink (primary button)
  - success-text on pane, success-soft
  - accent (focus ring) on ground, pane: ≥ 3:1
  - A failing pair names itself in the test title, so a later palette change can't quietly break AA
- **`success-text` token**, settled at spec time and mirroring `accent-text`: `--yk-success-text` is `#177544` in light (5.0:1 on success-soft, 5.7:1 on pane) and `#4CC38A` in dark. It is exposed as `--color-success-text` in `@theme inline`. `success` stays for the dot, the step check and other fills
  - `src/components/workspace/StatusPill.tsx` ("Now"): `text-success` → `text-success-text`. Light was 4.40:1 and failed
  - `src/components/artifacts/contact/EmailRow.tsx` ("Copied" label and icon): `text-success` → `text-success-text`, so success used as text always comes from one token
- **Waiting step rows** `src/components/chat/message-stream/assistant-message/steps-block/StepRow.tsx`: drop `opacity-55`. At 55% opacity, muted text on soft is 2.1:1 in light and the identifier is 3.7:1. A waiting row shows both its identifier and its argument in `text-muted` (4.8:1 light, 5.8:1 dark). The dashed icon and the sr-only state still tell it apart from a running row, so colour is never the only cue
- **Page heading** `src/components/workspace/Header.tsx`: the name `<p>` becomes the page's one `<h1>`, with the same classes so nothing moves. The outline is then h1 name → h2 canvas or sheet title / empty state → h3 section → h4 card. Check that the sheet's `BaseDialog.Title` renders as an `h2` and that no level is skipped inside an open artifact
- **Keyboard and focus audit**, fixing only what fails. The behaviour already exists from earlier phases, so this phase confirms it and repairs gaps:
  - Tab order at 1280px follows header → chat top row (Hide chat, Settings) → messages (steps toggle, cards, citations, chips under a fallback) → composer (chips, input, slash, send) → divider → canvas tabs → canvas header → artifact body
  - At 375px the order is header (CV, Settings) → messages → composer. The sheet traps focus and gives it back to its opener
  - Every control shows the 2px accent ring with a 2px offset. Look for controls the global `:where(...)` selector misses, e.g. a Base UI part that renders a `div`
  - No focusable element sits inside a hidden region: the collapsed chat or canvas, a collapsed steps block (`inert`), the hidden Everything copy (`hidden`), or a closed popover
  - A busy answer keeps focus where it was: composer, chips and Ask next stay focusable through `focusableWhenDisabled` / `aria-disabled`
  - After a language switch, focus starts at the top of the new page and does not stay on a removed node
- **Live region audit** `src/components/chat/message-stream/ReplyAnnouncer.tsx` and `MessageStream.tsx`: each finished reply (intent or fallback) is announced once as plain text, never word by word. The intro is announced once on load, and a repeated identical reply is announced again. The "Copied" toast and the clipboard-refused message (`role="status"`) are announced. The streaming reply text itself carries no live region. Fix only what fails
- **Reduced motion audit**: under `prefers-reduced-motion: reduce`, each of these appears in its final state: agent steps and reply (`useCopilot`), caret, skeleton shimmer, step collapse, sheet slide and scrim, popover and menu scale, toast, citation ring, view-toggle width and fade (`useSplit` motion), and list scroll (`scrollBehavior`). The global rule in `globals.css` covers CSS. Check each JS path that waits for `transitionend` or `animationend`, since with reduced motion those events never fire (StepsBlock already handles this; look for others)

## Content and copy

- No new UI copy and no content change. If the audit finds an unnamed control, its label goes into `messages/{en,tr,fr}.json` under that feature's existing namespace in all three languages, and the key is listed here

## Out of Scope

- Playwright and axe automation (Phase 32); no new dependencies
- 404, error boundary, no-JS path (Phase 30)
- Any other palette change. Only `success-text` is added; the D13 values stay
- Line contrast: hairlines and `line-strong` borders (1.6–1.8:1) are decorative. Every control they edge is identified by its text or icon, so WCAG 1.4.11 does not apply to them

## Notes

- Scope: one audit-and-fix pass over the built workspace. Much of it already exists: the global reduced-motion rule, the `prefersReducedMotion` paths in `useCopilot`, `useSplit`, StepsBlock and scrolling, `ReplyAnnouncer`, the focus ring, Base UI's dialog focus trap, and `focusableWhenDisabled` during busy. The code goals are the contrast test, `success-text`, the waiting-row fix and the `<h1>`. The audits only change code where a check fails
- Depends on: Phases 25, 26, 27, 34, 35 and the fixes after them (everything being audited); no open decisions
- Decided at spec time: the "Now" pill fails AA in light (4.40:1), and the developer chose a new `success-text` token over ink text or darkening `success`. Record the token in `context/theme.md` § Colour (new row: Success text, `#177544` / `#4CC38A`, "Success used as text (contrast-safe)"), and change the Success row's use to drop "Now", "Copied"
- Measured at spec time, all passing: muted 4.8–5.6:1 light and 5.8–7.3:1 dark; accent-text ≥ 5.1:1; on-accent 5.2:1 and 6.3:1; focus ring on ground 4.75:1 light and 6.2:1 dark
- Constraints:
  - Hard Constraint 7: reading never waits on motion
  - Hard Constraint 13: light and dark are equal
  - coding-standards § Motion & Accessibility: live region announces once; focus ring; `transition-[color,background-color]` only on focusable controls; colour is never the only cue
  - coding-standards § Theming: semantic tokens only, no raw hex in components
  - The contrast test runs in Node with no network; reading a repo file with `fs` is fine
- **Deviations recorded during implementation**
  - Live region: the intro is **not** announced on load. Phase 24 decided this on purpose (the intro is already on the page when it loads), and that decision wins over this spec's line saying it is announced
  - Added: the settings popover was an unnamed `dialog`. `PopoverPopup` in `src/components/ui/popover.tsx` gains an optional `label` prop (kit parts hold no copy), and `SettingsPopover` passes the existing `workspace.settings` key. No new UI copy
  - Added: after a language switch focus fell to `body`, and the first Tab left the page because the focus starting point stayed in the closed popover. New `src/hooks/use-page-focus.ts`: `LanguageSelect` calls `requestPageFocus()` before navigating, and `Workspace` calls `usePageFocus()`, which focuses the shown `<h1>` once on the new page. The `<h1>` gets `tabIndex={-1}` and `outline-hidden`, so it is a focus target, not a Tab stop. A fresh load still leaves focus on `body`
  - Added: in chat-only view the inline `ArtifactPreview` put its `h3` sections straight under the `h1`. Its title is now an `h2` (the wrapper `span` became a `div`), matching the canvas outline
  - Kept as designed: the composer input shows focus on its row through `focus-within` (ink border plus accent-soft glow), not the 2px outline; menu and select items show focus with their highlight background, as Base UI does
  - `/dev/theme` gains a `success-text` swatch, and its status pill sample uses the new token
  - Added in `/feature test`: the contrast test also checks the two hover fills drawn with opacity, using `blend` over the pane. Primary hover `bg-ink/85` with pane text needs 4.5:1. Send hover `bg-accent/90` holds only the arrow icon, so it needs 3:1 (WCAG 1.4.11); light is 4.42:1. It also covers hex parsing (upper case, no `#`) and `readThemeTokens` with a nested block and an unclosed dark block
- Verification:
  - `npm test`: the contrast pairs pass in both themes, and the helpers are tested against known ratios (black on white 21:1; `#777777` on white about 4.48:1); `npm run lint` and `npm run build` pass
  - Keyboard only, 1280px, light and dark: walk the Tab order above through an answer, the Hide chat / Show chat swap, `⌘\` and `⌘⇧\`, the divider keys, the tabs, a citation and the settings popover. The ring is visible everywhere and focus never lands on `body` or in a hidden pane
  - Keyboard only, 375px: header → messages → composer; open the sheet from a card, Tab stays inside, Esc returns focus to the card
  - VoiceOver (macOS) in EN and one of TR or FR: the rotor's heading list starts with the name as h1; a chip answer is read once when finished; a fallback is read; "Copied" is read
  - Reduced motion on (DevTools rendering emulation, light and dark): every item in the reduced-motion list appears at once, and nothing waits on an event that never fires
  - Light theme: the "Now" pill and "Copied" use the darker green; dark theme looks unchanged

# Phase 27b — Citation Jumps & Hash URLs

## Status

Not Started

## Goals

- **Shared anchor scroll**:
  - The scroll logic in `src/components/artifacts/everything/PageNav.tsx` (`getScrollParent` plus the offset `scrollTo`) moves into `src/lib/scroll.ts`, as `scrollToAnchor(root, anchor)`.
  - `scrollToAnchor` finds `[data-anchor="…"]` inside `root`, scrolls its scroll container so the element sits at the top, and returns the element, or `null` when it isn't there.
  - Scrolling is smooth, or instant with reduced motion (`scrollBehavior()`).
  - `PageNav` uses it and behaves as before.
- **Citation click**:
  - `Citations.tsx` calls a new `onCite(artifact, anchor)` instead of `onOpen(artifact)`, through `AssistantMessage` and `MessageStream`.
  - `Workspace` handles `onCite`:
    - It opens the artifact with `useOpenArtifact` (a tab on desktop, the sheet on mobile).
    - It stores a jump request, `{ artifact, anchor, seq }`, in `useState`. `seq` makes a second click on the same chip jump again.
  - The request is passing UI state, so the reducer doesn't change.
- **Anchor jump hook**: `src/hooks/use-anchor-jump.ts` (client), `useAnchorJump(scrollRef, shown, jump)`. `Canvas` and `ArtifactSheet` both use it.
  - When `jump.artifact` is the view on screen, it runs after that view is mounted.
  - It runs after the view's own "scroll to top on change" effect, so the order is: top, then the anchor.
  - It calls `scrollToAnchor` inside the scroll region. Lookup stays inside the visible panel, because `data-anchor` values repeat between the canvas and the sheet.
  - It then plays the ring: it removes `data-cited`, forces a reflow, sets `data-cited` again, and clears it on `animationend`.
  - It never expands a case study and never adds a "cited" label (C6).
- **Ring style**:
  - One rule in `src/app/globals.css`: `[data-cited] { animation: var(--animate-cite) }`. This uses the existing `yk-cite` keyframes and the 1200ms `--duration-highlight`.
  - Anchors without a border or radius of their own (a timeline item, an email row) get the radius the ring needs, so the ring reads as a rounded outline.
  - With reduced motion the global rule turns the animation off. The jump is then an instant scroll with no ring, which is the final state.
- **Hash on load (read only)**:
  - `src/lib/chat/hash.ts` exports `artifactFromHash(hash, available)`:
    - It strips `#`, trims and lowercases the hash.
    - It returns the `ArtifactId` when that artifact is in `available`, and `null` otherwise.
  - A client hook, `src/hooks/use-hash-artifact.ts`, runs once after mount and again on `hashchange`. When the hash names an available artifact, it opens it through `useOpenArtifact`: a tab on desktop, the sheet on mobile.
  - It never writes the hash: no `replaceState`, no `pushState` (decided at spec time).
  - Unknown hashes and hashes for empty sections are ignored, and the page stays on the Summary.
  - `available` comes from the page through `getAvailableArtifacts`, so a hash follows the same empty-section rule as tabs and commands.
- **Sheet focus return**:
  - Check that closing the sheet (Close, Esc, scrim) returns focus to what opened it: the artifact card, the citation chip, or a Summary or header button.
  - If Base UI doesn't, fix it with the dialog's `finalFocus`.
  - A sheet opened from a hash has no opener, so focus goes to the composer input.
- **Tests**: `src/lib/chat/hash.test.ts`:
  - a valid hash
  - a missing `#`, uppercase and whitespace
  - the empty string and `#`
  - an unknown id
  - an empty section left out of `available`

## States

| Case | Desktop (≥ 760px) | Mobile |
| --- | --- | --- |
| Citation, artifact not open | Tab opens, scrolls to the anchor, ring fades over 1.2s | Sheet opens on the artifact, scrolls to the anchor, ring |
| Citation, artifact already active | Scrolls from where it is to the anchor, ring plays again | Same, inside the open sheet |
| Same chip clicked twice | Jumps and rings again (`seq`) | Same |
| Anchor missing from the view | Artifact opens at the top, no ring | Same |
| Reduced motion | Instant scroll, no ring | Instant scroll, no ring |
| Load `/en#projects` | Summary tab stays, `projects.tsx` opens and becomes active | Sheet opens on Projects over the intro |
| Load `/en#nope`, or a hash for an empty section | Normal load: intro and Summary | Normal load: intro only |
| Hash changed in the address bar | Opens that artifact | Opens the sheet |
| Language switch from `/en#projects` | `/tr` loads with no hash and restarts (Phase 27a) | Same |

## Out of Scope

- Writing the hash while browsing, and Back walking through artifacts. This was decided at spec time: the address bar only ever opens an artifact.
- Crawlable server HTML for every section (D08's open half, Phases 28 and 30)
- Expanding a case study or labelling a card "cited" (C6)
- Citation jumps in chat-only view's inline preview (Phase 34)

## Notes

- Scope: moving within an artifact, both from a citation and from the URL. It also covers the focus-return check that Phase 24 left to Phase 27.
- No new copy. Citation chips already show `file.tsx#anchor`, which is never translated.
- Depends on:
  - Phase 27a: the `Workspace` structure. `getAvailableArtifacts` reaches it as a prop next to `header`.
  - Phase 24: `Citations` and the artifact card
  - Phase 20: `PageNav`'s scroll
  - Phase 22a: `getArtifactAnchors`, which `anchors.test.ts` checks against `chat.json`
  - Phase 14: the sheet
- Constraints:
  - D02: motion is CSS only. The ring is a CSS animation set off by an attribute, with no Web Animations call and no motion library.
  - Reading never waits on motion: a citation opens the finished artifact with no steps or skeleton.
  - `src/lib/chat/hash.ts` stays pure. `src/lib/scroll.ts` is DOM code and is only called from event handlers and effects.
  - The canvas body and the sheet body stay the scroll regions. The page itself never scrolls.
  - coding-standards: hooks shared by two files go in `src/hooks/`, along with the template, `@/` imports and comments of at most 75 characters.
- Citation targets to check on screen, from `chat.json`:
  - `hero` and `about` on Summary
  - `lineup`, `watchlist-picker` and `diplomatic-interactions` on Projects
  - `experience`, `improva` and `skills` on Experience
  - `education` and `languages` on Credentials
  - `email` and `cv` on Contact
- Verification:
  - `npm test`, `npm run lint` and `npm run build` pass. `PageNav` in Show everything still scrolls.
  - `/en` at 1280px, light and dark:
    - Every target above scrolls to the top of the canvas with the accent ring, and the ring fades out.
    - A second click rings again.
    - A citation to an artifact that isn't open opens its tab first.
  - `/tr` at 375px, light and dark:
    - A citation opens the sheet on the anchor with the ring.
    - Closing the sheet with Close, Esc or the scrim returns focus to the chip.
    - The card's "Open ↑" gets focus back too.
  - Hash:
    - `/en#projects` at 1280px opens the Projects tab.
    - `/fr#contact` at 375px opens the sheet.
    - `/en#nope` loads normally.
    - Editing the hash on the page opens the new artifact, and the URL is never rewritten.
  - Reduced motion: citations jump instantly with no ring.

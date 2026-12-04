# Phase 28b — Crawlable Content in the Server HTML

## Status

Completed

## Goals

- Every locale's server HTML (`/en`, `/tr`, `/fr`) contains the full Everything content at load, in every view and at every width: summary, about, skills, projects, experience, certificates, education, contact
- It is the same `Everything` artifact already passed as `views.everything` from `src/app/[locale]/page.tsx`, not a second hand-written copy, so content stays in one place
- Until the visitor opens it, the copy is inert: a wrapper with the `hidden` attribute, so it is not painted, not focusable, not in the accessibility tree and causes no layout shift
- Opening Everything, any artifact, a citation or a hash URL works exactly as before

## Notes

- Problem: the workspace starts chat only with no tabs (Fix — Chat-Only Start), and `Canvas` and `ArtifactSheet` render a view only when it is active. The server HTML holds the chat and nothing of the portfolio, which breaks Hard Constraint 4 ("content is in the server HTML") and leaves 28a's metadata pointing at an empty page. This finishes D08 ("crawlable server HTML … still to solve in Phase 28 or 30").
- Why `hidden` is acceptable: it is the tab-panel pattern (content one click away, behind "Show everything"), which search engines index. The copy must stay mounted after hydration, because crawlers run JS too.
- Placement: pick the spot that keeps the copy in the HTML regardless of split, view or breakpoint, e.g. a server-rendered hidden block in `page.tsx` beside the workspace. Record the choice.
- Checks while building:
  - Citation and hash jumps must still land in the visible artifact: `src/hooks/use-anchor-jump.ts` must look up `data-anchor` inside its scroll root, never document-wide, or the hidden copy wins
  - No duplicate `id` attributes in the page (axe or the browser's issues panel)
  - Hydration cost: the second `Everything` tree hydrates its client parts (copy email, case study toggle). If that shows in the profiler, a server-only render of the same markup is fine, as long as it reads the same content and components
- Scope: content in the server HTML only. Metadata, sitemap and JSON-LD are 28a; a no-JS reading path (seeing content without JavaScript) stays in Phase 30.
- Depends on: Phase 28a (order only; no code dependency).
- Constraints: Hard Constraints 2 and 4; no new visible text, so no `messages/` keys; nothing changes on screen.
- Docs to update when implemented: the D08 row in `todo.md` § Open Decisions (with the developer's go-ahead) to say crawlable HTML is done.
- Verification:
  - `curl -s localhost:3000/tr` (dev or `npm run start`) contains a Turkish project summary, a certificate name and the contact email; same for `/en` and `/fr` in their languages
  - At 375px and 1280px, light and dark: the page looks and behaves exactly as before; Tab never reaches hidden content; a screen reader does not read it
  - Show everything, a citation chip and `/tr#projects` still scroll to the right section with the ring
  - `npm test`, `npm run lint` and `npm run build` pass

### Deviations recorded during implementation

- **Placement: inside `Workspace`, not `page.tsx`** (`src/components/workspace/Workspace.tsx`, after `ArtifactSheet`): `HeroActions` and `AskNext` read `WorkspaceActionsContext`, so the copy sits inside the provider and its buttons match the live ones. It is the same `views.everything` element, rendered in a `<div hidden>` in every view and at every width
- **`use-anchor-jump.ts` needed no change**: `scrollToAnchor` already queries inside its root (canvas body, sheet body, Everything's own nav); the document-wide lookups in the workspace only target tab and chat-button ids, which the copy doesn't contain. Checked: Show everything nav, `/tr#projects`, citation chips on desktop and in the mobile sheet all land in the visible artifact, and the ring never plays in the copy
- **Hydration cost not profiled**: the copy's client parts (`HeroActions`, `EmailRow`, `PageNav`, `SummaryPhoto`, case study toggle) are already in the bundle, so no new JS; `/en` HTML grows from 228 KB to 293 KB uncompressed. No visible slowdown at 375px or 1280px. The copy's `SummaryPhoto` loads even under `display: none` (lazy loading doesn't skip it): one 11 KB webp on mobile at load, the same file the Summary shows later, so it's cached; desktop already loads it for the chat-only preview (found in `/feature review`, accepted)
- **Verified:** server HTML of `/en`, `/tr`, `/fr` has a project summary, an experience highlight, the school and the email in its language; the copy has no paint, no tab stops (28 links and buttons inside, all under `display: none`), no duplicate ids, and its text is absent from the accessibility tree. The content has no certificates yet, so the spec's "certificate name" check can't run until Phase 31

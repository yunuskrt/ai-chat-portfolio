# Phase 28b — Crawlable Content in the Server HTML

## Status

Not Started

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

- (none yet)

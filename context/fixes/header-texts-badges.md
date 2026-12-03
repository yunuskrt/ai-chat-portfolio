# Fix — Header Texts and Badges

## Status

Completed

## Goals

- **No "Portfolio copilot"**: the header subtitle is the role alone ("Software engineer") at every width. `src/components/workspace/Header.tsx` drops both subtitle spans (desktop `copilot · role`, mobile `role · location`) for one `{role}` line, and its `location` prop goes, along with `location={profile.location}` in `src/app/[locale]/page.tsx`. `workspace.header.copilot` leaves `messages/{en,tr,fr}.json`
- **No "Based in Istanbul" anywhere**: the `profile.status` pill leaves the three places that show it:
  - Header: the `<StatusPill>` and its `status` prop in `Header.tsx`. The `--container-status` breakpoint in `src/app/globals.css` goes too, since only that pill used it
  - Summary hero: the pill and the `status` prop in `src/components/artifacts/SummaryHero.tsx`, and `status={profile.status}` in `Summary.tsx` and `Everything.tsx`
  - Contact card: the pill and the `status` prop in `src/components/artifacts/Contact.tsx`. The location line stays. `status={profile.status}` leaves `Everything.tsx`, `src/app/[locale]/page.tsx` and `src/app/dev/canvas/page.tsx`
- **No `status` field in content**: `status` leaves `profileSchema` in `src/lib/content/schemas.ts`, the `profile` block in `src/content/portfolio.json` (EN, TR, FR) and the profile fixture in `src/lib/content/schemas.test.ts`
- **No context bar**: the "Knowledge base loaded" bar and its area pills go at every width:
  - `src/components/workspace/ContextBar.tsx` is deleted
  - The `contextBar` prop leaves `ChatPane.tsx` and `Workspace.tsx`, and leaves the `<Workspace>` call in `src/app/[locale]/page.tsx`
  - The `workspace.contextBar` namespace leaves `messages/{en,tr,fr}.json`
  - `getSkillAreas` in `src/lib/content/derived.ts`, now unused, is deleted along with its tests in `derived.test.ts`
- **`StatusPill` stays**: the work timeline still uses it for "Now" (`TimelineItem.tsx`). The online dot on the avatar stays too
- **Docs follow**:
  - `context/project-overview.md`: § F Summary row without "status". § G identity reads "name, role", with no "Portfolio copilot" and no availability status. The context bar bullet goes. `status: L` leaves the `Profile` model
  - `context/theme.md`: the Soft colour role without "Context bar". No **Context bar** layout bullet, and no context bar in the **Mobile** bullet. The desktop header bullet reads "name, role" with no status pill. The Accessibility status examples drop "Open to…"
  - `context/screenshots/notes.md`: the C11 row and the line 31 bullet record the removal, the same way the Phase 23 notes do

## Notes

- Why: the developer wants a quieter header. The "Portfolio copilot" label, the location badge and the knowledge-base bar repeated things the page already shows. Reference: `context/screenshots/fixes/fix-header-texts-badges.png`
- Decisions (asked before writing): the `status` field is deleted, not just hidden. The mobile subtitle also becomes role only, so it matches desktop. The context bar goes on mobile as well as desktop
- Out of scope: the avatar, header buttons, `profile.location` (still shown in Summary About and the Contact card) and the `success-soft` token (still used by the "Now" pill)
- Completed specs (Phases 11, 15, 19 and others) keep their mentions of these elements. They record what was built then, and this fix records the removal
- `context/todo.md` § Settled D12 still says the mobile context bar shows "Knowledge base loaded". todo.md is not edited here. The developer updates that row on confirmation
- Constraints: schema and content change together (ai-interaction § Content Changes). Message key parity across EN, TR and FR. No dead code is left behind (unused props, helper, breakpoint, copy). Header text still truncates at 360px with no horizontal scroll
- Verification:
  - `npm test` (schemas, derived, message key parity), `npm run lint`, `npm run build`
  - At 375px and 1280px, light and dark: the header shows avatar, name and "Software engineer" with no pill, and no bar sits under the header. Summary hero and Contact card have no status pill. The "Now" pill still shows in the timeline
  - `/en` and `/tr` (and `/fr`): the subtitle shows the localized role
  - The `…` menu range (760–1023px) and the Show everything view still lay out correctly
- **Deviations recorded during implementation**:
  - Added during review at the developer's request: the Turkish `profile.role` in `src/content/portfolio.json` changes from "Yazılım mühendisi" to "Bilgisayar mühendisi", and the French one from "Ingénieur logiciel" to "Ingénieur informatique" to match. EN stays "Software engineer". Only the header reads `profile.role`, so nothing else changes

# Fix — Remove Writing

## Status

Completed

## Goals

- **No Writing artifact**: `'writing'` leaves `ARTIFACT_IDS` in `src/lib/content/schemas.ts`, and `writing.md` leaves `ARTIFACT_FILES` in `src/lib/chat/artifacts.ts`. The `writing` filler leaves `src/components/dev/CanvasPreview.tsx`
- **No posts in content**: `postSchema`, the `Post` type and the `posts` field leave `portfolioSchema`. `"posts": []` leaves `src/content/portfolio.json`. The post fixtures and tests leave `schemas.test.ts`, and the file-name test in `tabs.test.ts` stops naming `writing.md`
- **No Writing copy**: `workspace.artifacts.writing` leaves `messages/{en,tr,fr}.json`
- **Docs follow**:
  - `context/project-overview.md`: no `/blog` command, no Writing row, no `Post` model, no `'writing'` in `ArtifactId`, nothing about blog content in MVP or Status
  - `context/theme.md`: no Writing in the Show everything order or the empty-content rule
  - `context/todo.md`: Phase 19 becomes **Contact Artifact**, without `D09` in its needs. D09's settled row records the removal. "Blog posts and a writing pipeline" leaves § Deferred
  - `context/screenshots/notes.md`: D09's row records the removal
- **Specs**: `phase-19b-writing-artifact.md` is deleted (never built), and `phase-19a-contact-artifact.md` becomes `phase-19-contact-artifact.md`, the single Phase 19 spec, with no mention of Writing

## Notes

- Why: the developer decided the portfolio will have no blog or writing section. Writing was hidden while empty (D09), but its id, schema and copy were still in the code
- Completed specs (Phases 02, 03, 06, 10, 13a, 13b and 14) keep their Writing mentions: they record what was built then, and this fix records the removal
- Constraints: every place that lists artifacts still works with six ids (canvas tabs, sheet chips, empty state, dev preview); schema and content change together (ai-interaction § Content Changes)
- Verification: `npm test` (schemas, tabs, messages key parity), `npm run lint`, `npm run build`; `/dev/canvas` lists six open buttons with no `writing.md`; the real page still loads at `/en`

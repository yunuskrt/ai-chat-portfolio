# Fix — Education-Only Credentials

## Status

Completed

## Goals

While `src/content/portfolio.json` has no certificates, nothing visible names certificates: the Credentials artifact reads "Education" everywhere and `/certs` is hidden. The first certificate brings back today's labels and `/certs` with no code change. The labels already follow content in three places (the chip, the reply and the citations, through the `certificates` variant, 31a). This fix covers the places that don't yet.

### 1. One derived title for the Credentials artifact

- **A pure helper in `src/lib/content/`** picks the Credentials label from content, beside the 31a conditions in `chat-derive.ts` (`meetsCondition`). It returns a state, not a string: `'education'` while there are no certificates, `'certificates'` once one exists. Keep it a union so A3 (badges, E06) can add its states (badges only, both) without reshaping callers
- **UI copy per state**, in `messages/{en,tr,fr}.json`, same keys in all three:
  - `workspace.artifacts.credentials` stays "Certificates and education" / "Sertifikalar ve eğitim" / "Certificats et formation"
  - a new key for the education state: "Education" / "Eğitim" / "Formation" (the words the chip already uses)
  - the Show everything nav (`artifacts.everything.nav.credentials`: "Credentials" / "Belgeler" / "Diplômes") gets the same two states, so it reads "Education" / "Eğitim" / "Formation" while empty
- **Every place that shows the title uses it.** Today each one does `t(`…artifacts.${id}`)`, so give them one shared way to read the title (a hook in `src/hooks/` or a resolved title map passed from the page; pick the one that fits how the workspace already receives content). The places:
  - `src/components/workspace/canvas/CanvasHeader.tsx` (canvas header)
  - `src/components/workspace/ArtifactSheet.tsx` (sheet title and its chips for other artifacts)
  - `src/components/chat/message-stream/assistant-message/ArtifactCard.tsx` (artifact card)
  - `src/components/chat/message-stream/assistant-message/ArtifactPreview.tsx` (chat-only preview)
  - `src/hooks/use-command-description.ts` (slash menu and `/help` descriptions)
  - `src/components/artifacts/everything/PageNav.tsx` (Show everything nav)
- Tabs and file names stay `credentials.tsx` (file names aren't translated and name no certificate)

### 2. `/certs` only while a certificate exists

- **Variants can carry a slash command and steps.** `variantSchema` in `src/lib/content/schemas.ts` gains `slash` and `steps` (both optional), applied by the resolver like `chipLabel`, `reply` and `citations`
- **`src/content/chat.json`**, `credentials` intent:
  - `"slash": "/certs"` moves from the intent into its `certificates` variant
  - the base `steps` lose `read("certificates.json")`; the variant's `steps` keep today's four
- **Follows from it, no extra code:**
  - the slash menu and `/help` list commands from resolved intents (`src/lib/chat/commands.ts`), so `/certs` disappears from both
  - typing `/certs` while hidden gets the fallback, like any unknown command
- The schema tests and the "chat.json names no portfolio fact" guard still pass

### 3. The AI doesn't mention certificates

- `src/lib/agent/prompt.ts` lists the topics visitors ask about as fixed text ("…education, certificates and contact details"). Build that list from `knowledge.sections`, which already leaves out empty sections
- `read_section` and the `show_artifact` anchors already skip empty sections (`src/lib/agent/knowledge.ts`, `src/lib/content/anchors.ts`); check that nothing else in the prompt or tools names certificates while there are none

### 4. Already right, check only

- The Summary figures hide a zero count (`getSummaryFigures`)
- The Certificates card in Credentials and Show everything is hidden while empty
- The credentials chip reads "Education" and its Ask next button takes the chip's label

### 5. Tests

- The title helper in both states: no certificate, and one certificate
- The resolver applies a variant's `slash` and `steps`; `/certs` is listed by `listCommands` only with a certificate
- The system prompt names certificates only when the section has content
- Existing tests that expect `/certs` or the four steps without certificates follow the new rule

### 6. Docs follow

- `context/project-overview.md`:
  - § Data Models, `Intent.variants`: add `slash?` and `steps?`
  - § C, the slash command list: `/certs` shows only while a certificate exists
  - § F: the Credentials title reads "Education" until the first certificate
- `context/theme.md`, § Empty content: the Credentials title and `/certs` follow the certificates

## Notes

- Why: there are no certificates yet, and the developer wants nothing on the site to name them until the first one is added (`context/docs/content-update-prompts.md`, A1)
- Decisions (asked before writing): the labels read "Education" and `/certs` is hidden until the first certificate; both come back with no code change
- Badges: planned in A3 (E06), not built here. The helper returns a state union so badges can add states later; the copy for those states comes with E06
- Out of scope:
  - the credentials intent's keywords (a visitor typing "certificates" still gets the education answer, which is true)
  - the Credentials artifact layout
  - the certificate schema (E06)
- Verify in the browser at 375px and 1280px, light and dark, in EN, TR and FR: the canvas header, sheet, artifact card, chat-only preview, slash menu, `/help` and the Show everything nav all read "Education", and `/certs` is gone. Then add a temporary certificate locally (not committed) to see every label and `/certs` come back

**Deviations recorded during implementation:**

- The title helper (`getCredentialsState`, `credentialsLabelKey`) lives in `src/lib/content/derived.ts`, not beside `meetsCondition` in `chat-derive.ts`: it drives UI labels, like the other content helpers components read there (`getAvailableArtifacts`, `getEverythingGroups`), while `chat-derive.ts` holds the chat-only rules
- The shared title is a hook, `useArtifactTitle` (`src/hooks/use-artifact-title.ts`), reading the state from a `CredentialsStateContext` that `Workspace` provides; the page passes the state as a prop. Outside a workspace (dev previews) it defaults to the full title
- `PageNav` takes the state as a prop from `Everything` instead of the hook: `Everything` already receives the certificates, so the nav follows content wherever it renders, `/dev/canvas` included, where no workspace provides the context
- Added: a variant's `slash` must not repeat another intent's command, so the schema checks every intent's base and variant slashes together (`intentSlashes`), and the reserved-command check in `load.ts` covers variant slashes too

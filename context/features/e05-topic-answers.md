# E05 — Topic Answers

## Status

Completed

## Goals

- **Cross-section citations in `show_artifact`** (`src/lib/agent/tools.ts`):
  - `artifact` stays the one view that opens: the section holding most of the evidence.
  - `anchors` become `"artifact#anchor"` strings from any view, at most `MAX_CITATIONS = 6` (was 3). In the strict schema they are an `enum` of every valid pair, built from `knowledge.anchors`, so the model can't name an anchor that doesn't exist.
  - The server still checks every pair, drops unknown ones and duplicates, and returns each as `{ artifact, anchor }`. Citations keep the model's order.
  - `everything` stays openable but its group anchors are not citable: they duplicate the real views' anchors.
  - The tool description lists the valid pairs per view, as today.
- **System prompt** (`src/lib/agent/prompt.ts`):
  - A question about a topic, skill area or technology ("What is your knowledge in AI engineering?", "Have you built anything with web scraping?") reads every section that can hold evidence: skills, projects, experience, and certificates and badges when they exist.
  - The answer stays 2 to 5 sentences and names the strongest evidence from each section that has some.
  - It calls `show_artifact` once: the view with most of the evidence opens, and up to 6 anchors cite items across views.
  - A question about one section keeps reading only what it needs; the up-to-6 limit applies, not a minimum.
  - The rules for unknown answers, small talk and formatting stay as they are.
- **No client change expected.** Citation chips already carry their own artifact (`Citations.tsx`), and `onCite` in `Workspace.tsx` opens that artifact and jumps to the anchor, on the canvas and in the mobile sheet. The protocol (`citationSchema`) already allows any artifact per citation. Confirm this in the browser; any fix needed is recorded as a deviation.
- **Prewritten answers unchanged.** Chips, follow-ups, Ask next, slash commands, the matcher fallback and their citations in `chat.json` keep working as they do.
- **Unit tests** (`src/lib/agent/tools.test.ts`, `src/lib/agent/knowledge.test.ts`):
  - the anchor enum holds every `artifact#anchor` pair from `knowledge.anchors` except `everything`'s, and follows content (an empty section adds none)
  - a call that cites three views returns citations for each, with `artifact` the main view
  - unknown pairs, malformed strings (no `#`), duplicates and `everything#…` are dropped; more than 6 is rejected by the schema
  - `MAX_CITATIONS` is 6
  - the system prompt holds the topic rule, and names certificates and badges in it only when they exist
- **Docs:**
  - `context/project-overview.md`: the § A line on model answers says a topic answer cites across sections; add E05 to § Extra Features and the build order.
  - `context/theme.md` § Citations: a chip may open a view other than the answer's own.

## Topic questions (eval checklist)

Run during `/feature test` against the real model (D15), in the browser. Each question in EN, and in TR or FR at least once per question. Check that the steps read the expected sections, the chips cite items from them, and the reply invents nothing.

| # | Question (EN / TR / FR) | Expected sections read and cited |
| - | ----------------------- | -------------------------------- |
| 1 | What is your knowledge in AI engineering? / Yapay zeka mühendisliği bilgin nedir? / Quelles sont vos compétences en ingénierie IA ? | skills, projects (AI ones), certificates, experience (Improva) |
| 2 | Have you built anything with web scraping? / Web scraping ile bir şey geliştirdin mi? / Avez-vous réalisé quelque chose avec du web scraping ? | projects (Lineup), skills |
| 3 | What is your experience with SAP BTP? / SAP BTP deneyimin nedir? / Quelle est votre expérience avec SAP BTP ? | experience (Improva), skills |
| 4 | Have you worked with MCP? / MCP ile çalıştın mı? / Avez-vous travaillé avec MCP ? | projects (Dev Vault), certificates, skills |
| 5 | Have you built mobile apps? / Mobil uygulama geliştirdin mi? / Avez-vous développé des applications mobiles ? | projects (Lineup and others with React Native), skills |

Control: "Do you know Rust?" reads the sections, says the content doesn't mention it, and opens contact, as today.

## Out of Scope

- RAG, embeddings or a vector store: the content fits in context and is read whole through tools.
- E01 (a question about one named project opens and highlights its card): its own spec.
- New UI, new message keys or a new artifact. The chip label stays `file#anchor`.

## Notes

- Scope: the model's tool schema, its prompt, tests and docs. No change to the prewritten engine, the reducer or the components unless the browser check finds a gap.
- Depends on: E04 (model chat) and Phase 31 (real content to cite). Comes before E01.
- Developer decisions (2026-12-25):
  - E05 goes before E01 in `todo.md`
  - the main view is the section with the strongest evidence; other views are reached through chips
  - the topic questions are a checklist in this spec, run in the browser, with no eval script
- Constraints:
  - HC3: answers come only from what `read_section` returned; the prompt keeps "never guess"
  - HC9: model text is still rendered as text, with only **bold** and `code`
  - D17 limits and the matcher fallback (D16) stay as they are
  - The strict tool schema must stay valid for the Responses API: `additionalProperties: false`, every property required
- Verification:
  - `npm test`, `npm run lint`, `npm run build`
  - the eval checklist above
  - Browser at 1280px and 375px, light and dark: a chip that cites another view opens it (canvas tab, or the mobile sheet) and rings the anchor
  - A chip still works with the chat hidden (artifact only) and in chat only
- **Deviations recorded during implementation:**
  - Prompt rules added after the browser run (the spec said formatting and unknown-answer rules stay as they are): never write anchors, file names or citation marks in the reply (the model wrote `[[projects#dev-vault]]` into the text); cite only items that mention what the answer says; the no-answer rule also covers a topic the content never mentions; a section with no evidence is neither named nor cited
  - Control expectation corrected: on main, "Do you know Rust?" also opened Experience (skills), not contact. With E05 the model added unrelated citations (e.g. `projects#lineup`) that three prompt changes did not stop
  - Added a required `found` flag to `show_artifact` (developer's choice): true only when the sections mention what was asked. With `found: false` the server opens contact and keeps no citations, whatever the model sends. The control now opens contact with no chips, in EN and TR; positive answers still cite across views
  - "A chip still works with the chat hidden": in artifact-only view there are no chips to click, so this check is not applicable; chat-only and split view were checked

# E01 — Project Questions

## Status

Completed

## Goals

- **A `focus` in `show_artifact`** (`src/lib/agent/tools.ts`):
  - New required, nullable field `focus`: one `view#anchor` pair from the same enum as `anchors`, or `null`. Strict schema: it stays in `required`, with `null` allowed in its type.
  - The server keeps it only when `found` is true, the pair is real and its view is the opened `artifact`. Otherwise it becomes `null`. `everything` is never a focus, as it is never cited.
  - A kept focus is also cited: if the model left it out of `anchors`, it is added first, still at most `MAX_CITATIONS`.
  - The tool result carries `focus` as the bare anchor (its view is the artifact).
  - The tool description says: set focus when the answer is about one item (one project, role, certificate or badge), else null.
- **System prompt** (`src/lib/agent/prompt.ts`):
  - A question about one item ("Tell me about Lineup", "What did you do at Siemens?") reads the section that holds it, opens that item's view and sets `focus` to it.
  - A topic question (E05), a question about a whole section, small talk and a no-answer reply set `focus` to null.
  - The other rules stay as they are.
- **Protocol** (`src/lib/agent/protocol.ts`): the `artifact` event gains `focus: string | null` (anchor only, non-empty when set). The endpoint sends it from the tool result.
- **Client state**:
  - `src/lib/agent/stream-answer.ts` passes `focus` on the `modelArtifact` action.
  - `src/lib/chat/reducer.ts`: `GeneratedAnswer` gains `focus: string | null` (starts `null`). A failed model answer that becomes the matcher's answer has no focus.
  - `src/lib/chat/answers.ts` exposes `focus` with the answer's artifact and citations; prewritten answers (intent, help, fallback, intro) always have `null`.
- **The jump** (bespoke components, no new UI):
  - **On finish:** when a model answer with a focus finishes and the canvas shows (desktop split or artifact only), the canvas opens its artifact at the focused card and plays the citation ring, as a chip click does today (`Workspace.tsx` `setJump`, `use-anchor-jump.ts`). It does not reopen a hidden canvas.
  - **On open:** for an answer with a focus, the artifact card, chat only's "Open in artifact view" and mobile's "Open ↑" open the artifact at the focus, like `onCite(artifact, focus)`, in place of a plain `onOpen(artifact)`. "Show all" in the chat only preview stays as it is.
  - Reduced motion: the scroll is instant and there is no ring (the existing jump path).
  - A case study is not expanded (C6).
- **Unit tests**:
  - `tools.test.ts`: focus kept for a real pair in the opened view; set to null for another view, an unknown pair, `everything`, or `found: false`; a focus missing from `anchors` is cited first and the list still stops at 6; the parameters schema lists `focus` in `required` and allows `null`.
  - `protocol.test.ts`: an artifact event with a focus and with `null` parses; one without `focus` is rejected.
  - `stream-answer.test.ts`: the `modelArtifact` action carries the focus.
  - `reducer.test.ts`: `modelArtifact` stores the focus; `modelFailed` leaves none.
  - `answers.test.ts`: a model answer exposes its focus; prewritten answers give `null`.
  - `knowledge.test.ts`: the prompt holds the one-item focus rule and the null cases.
  - `run-agent.test.ts`: `show_artifact` args include `focus`.
- **Docs**:
  - `context/project-overview.md`: § A, a question about one item opens its view at that card and rings it; the E01 bullet in § Extra Features matches this spec (any item, model only, by name).
  - `context/theme.md` § States: in "Answer running" step 5, a model answer with a focus opens at the focused card with the ring when the canvas shows; in § Mobile sheet, "Open ↑" opens at the focus.

## Questions to check (eval checklist)

Run during `/feature test` against the real model (D15), in the browser. Each in EN, and in TR or FR at least once.

| # | Question (EN / TR / FR) | Opens | Focus |
| - | ----------------------- | ----- | ----- |
| 1 | Tell me about Lineup / Bana Lineup'tan bahset / Parlez-moi de Lineup | projects | `projects#lineup` |
| 2 | What is Dev Vault? / Dev Vault nedir? / Qu'est-ce que Dev Vault ? | projects | `projects#dev-vault` |
| 3 | What did you do at Siemens? / Siemens'te ne yaptın? / Qu'avez-vous fait chez Siemens ? | experience | `experience#siemens` |
| 4 | Tell me about your Full Stack Agentic AI certificate / Full Stack Agentic AI sertifikandan bahset / Parlez-moi de votre certificat Full Stack Agentic AI | credentials | `credentials#full-stack-agentic-ai` |
| 5 | What do you know about AI engineering? (E05 topic) | the view with most evidence | none |
| 6 | Show me your projects (whole section) | projects, at the top | none |
| 7 | Tell me about your Rust project (no answer) | contact, no chips | none |

## Out of Scope

- **The prewritten matcher** (developer's choice: model only). Chips, slash commands, follow-ups and the fallback when the model fails or a limit hits keep their answers; `chat.json` and the content schemas do not change.
- Expanding the focused project's case study, and a focus inside the chat only inline preview.
- Matching by stack: a stack or technology question is a topic answer (E05).
- New UI, new message keys or a new artifact.

## Notes

- Scope: the model's tool and prompt, the stream protocol, the answer state and the jump on finish and on open. One spec: the server and client halves ship together, since the protocol change needs both.
- Depends on: E05 (cross-view `view#anchor` pairs, `found`) and Phase 31 (real content to focus).
- Developer decisions (2026-12-31):
  - the model sets the focus through `show_artifact`, checked by the server
  - the focus works for any item in the opened view, not only projects
  - model only: the matcher fallback is unchanged
  - the jump happens on finish when the canvas shows, and on open from the card, "Open in artifact view" and "Open ↑"
- The todo line says "opens Projects at that project's card"; the decisions widen it to any item.
- Constraints:
  - The strict tool schema stays valid for the Responses API: `additionalProperties: false`, every property required (`focus` is nullable, not optional)
  - HC3: a focus is only ever a real anchor of the opened view; `found: false` clears it
  - HC7: the jump is presentation only; reduced motion shows the card at once
  - HC9: model text is still rendered as text
  - D16 and D17 unchanged
- Verification:
  - `npm test`, `npm run lint`, `npm run build`
  - the eval checklist above
  - Browser at 1280px (split, then artifact only) and 375px, light and dark: the canvas lands on the focused card with the ring when the answer finishes; in chat only and on mobile, nothing scrolls until the card, "Open in artifact view" or "Open ↑" opens it at the card
  - Once with reduced motion: the card shows at once, no ring
  - A chip still jumps to its own anchor, and an answer without a focus opens at the top as today

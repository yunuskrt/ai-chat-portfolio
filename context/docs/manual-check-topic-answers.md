# Manual Check: Topic Answers (E05)

How to check by hand, in the browser, how model answers open artifacts and cite sections. It records the behaviour as of Fix — Chat-First Answers; when artifact behaviour changes, update the **Expected behaviour** section first, then the steps.

Spec: `context/features/e05-topic-answers.md`. Code: `src/lib/agent/tools.ts` (`show_artifact`) and `src/lib/agent/prompt.ts`.

## Expected behaviour

- **Typed questions go to the model.** Chips, follow-ups, Ask next and slash commands keep their prewritten answers and never use the model.
- **A topic question reads every section with evidence:** skills, projects, experience, and certificates and badges when they exist. The steps show one `read(<section>.json)` each, then one `render(<view>.tsx)`.
- **One view is linked:** the one holding most of the evidence, as **See more in …** under the reply. If the canvas already shows, it switches to that view; in chat only nothing opens until the link or a tag is clicked.
- **A short fact has no link:** a name, a location or spoken languages is just the reply, with no **See more** row.
- **Citations come from any view:** up to 6 tags after the See more link, named by item (Lineup, Improva, Skills). The Everything view is never cited.
- **A tag opens its own view:** on desktop its canvas tab, on mobile the bottom sheet, then it scrolls to the item and rings it.
- **The reply is plain text:** 2 to 5 sentences, only facts from the content, and no citation marks such as `[[projects#dev-vault]]`.
- **No answer in the content** (a technology that appears nowhere): an honest one-sentence reply that suggests getting in touch, **See more in Contact**, and no tags. The server enforces this through the `found` flag, whatever the model sends.

## Before you start

1. `git branch --show-current` shows the branch you want to check.
2. The dev server runs at http://localhost:3000 (`npm run dev`).
3. `.env.local` holds the OpenAI key: typed questions call the real model.
4. Each typed question counts toward the usage limits (10 a minute, 40 a day per IP). When one hits, the answer starts with "Live AI answers are paused…" and plays a prewritten answer. That is expected; wait a minute and go on.
5. Reload the page (⌘R) before each question, so earlier turns don't steer the next answer.

## 1. A topic answer cites several sections (desktop, English)

1. Open http://localhost:3000/en at a desktop width (1280px or more).
2. Type **What is your knowledge in AI engineering?** and press Enter.
3. When it finishes, click **Used N tools** to expand the steps. Expect `read(skills.json)`, `read(projects.json)`, `read(experience.json)`, `read(certificates.json)`, then one `render(….tsx)`.
4. Read the reply: 2 to 5 sentences naming skills, AI projects, the current role and the certificate. No `[[…]]` marks.
5. After **See more in …**, expect tags from different views, for example **Skills**, **Dev Vault**, **Full Stack Agentic AI**. At most 6.

## 2. A tag opens its own view

1. Click a tag from another view than the See more link names, for example **Dev Vault**.
2. The canvas switches to that view's tab and scrolls to the item, with a short accent ring (the ring is skipped with reduced motion).
3. Click a tag from a third view: its tab opens and scrolls the same way.
4. Repeat once from the chat-only view (start of the visit, before anything opens): the canvas opens beside the chat.

## 3. The other topic questions

| Type | Expect tags for |
| ---- | ---------------- |
| Have you built anything with web scraping? | the scraping projects (Lineup, Legacy Run, Watchlist Picker) |
| What is your experience with SAP BTP? | the Improva role, skills |
| Have you worked with MCP? | Dev Vault, the agentic AI certificate, often skills |
| Have you built mobile apps? | Lineup, often skills |

Compare every fact in the reply with the cards it cites. Anything not on a card is a failure.

## 4. A question the content can't answer

1. Type **Do you know Rust?**
2. Expect one honest sentence saying it isn't in the portfolio, and a suggestion to get in touch.
3. Expect **See more in Contact** and **no tags**.
4. Type **What is your name?** Expect the reply alone, with no See more row.

## 5. Mobile

1. Open Chrome DevTools (⌥⌘I), turn on the device toolbar and set the width to **375**.
2. Ask **Have you worked with MCP?**
3. Tap a tag from another view, such as **Full Stack Agentic AI**: the bottom sheet opens on that view, scrolled to the item.
4. Close the sheet (Close, scrim or Esc) and tap another tag: the sheet opens again on the right view.
5. The page never scrolls sideways.

## 6. Other languages and dark mode

1. Open the ⚙️ settings, pick **Türkçe** or **Français**, and set Appearance to **Dark**.
2. Ask the question in that language:

   | Turkish | French |
   | ------- | ------ |
   | Yapay zeka mühendisliği bilgin nedir? | Quelles sont vos compétences en ingénierie IA ? |
   | Web scraping ile bir şey geliştirdin mi? | Avez-vous réalisé quelque chose avec du web scraping ? |
   | SAP BTP deneyimin nedir? | Quelle est votre expérience avec SAP BTP ? |
   | MCP ile çalıştın mı? | Avez-vous travaillé avec MCP ? |
   | Mobil uygulama geliştirdin mi? | Avez-vous développé des applications mobiles ? |
   | Rust biliyor musun? | Connaissez-vous Rust ? |

3. Expect the reply in the page language (Turkish informal "sen", French formal "vous"), the same items tagged as in English, and everything readable in dark mode.

## 7. Prewritten answers are unchanged

1. Click the **Skills** suggestion chip, then type **/projects**.
2. Expect the prewritten text and steps, with tags only from the answer's own view. No model call happens (the usage limit does not count them).

## When something looks wrong

Note the question, the language, the width, light or dark, the steps shown, the reply and the tags. A wrong fact or a tag that cites the wrong item is a prompt or tool problem (`prompt.ts`, `tools.ts`); a tag that opens the wrong view or doesn't scroll is a client problem (`Workspace.tsx` `onCite`, `use-anchor-jump.ts`).

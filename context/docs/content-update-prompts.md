# Content Update Prompts

Copy-paste prompts for Claude Code, one for each kind of content change. Paste a prompt when a change is ready, and the app shows it to visitors: in the artifacts, in Show everything, in the prewritten answers and in the AI's answers.

## How to use this guide

1. Find your change in the **Quick index** below.
2. Copy its prompt, replace every `<…>` with your details, and paste it into Claude Code.
3. Answer Claude's questions. It asks in English and Turkish whenever something is unclear.
4. Review the TR and FR drafts it lists, then let it commit.

Some changes need app work first. They are marked **needs A1**, **needs A2** or **needs A3**: run that prompt from Part A once, before the first change that needs it.

---

## Quick index

| Item | Today | Change | Prompt |
| --- | --- | --- | --- |
| **App work** | | Hide certificate labels while there are none | [A1](#a1--fix-education-only-while-there-are-no-certificates) (do now) |
| | | Answers that cite several sections | [A2](#a2--e05-topic-answers-across-sections) (before launch) |
| | | Certificates and badges with images, PDF and purpose | [A3](#a3--e06-certificate-and-badge-showcase) (before the first certificate or badge) |
| **CV** | One English CV, `public/cv.pdf` | New CV · per-language CV · CV removed | [B1](#b1--cv) |
| **Projects** | 10 projects from `github_projects.md` | Added · changed · deployed · removed · reordered | [B2](#b2--projects) |
| **Certificates** | None, hidden | Added · changed · removed | [B3](#b3--certificates) (needs A3) |
| **Badges** | Not supported yet | Added · changed · removed | [B4](#b4--badges) (needs A3) |
| **Experience** | 3 roles | New role · changed text · left a job · removed | [B5](#b5--experience) |
| **Skills** | 7 groups, AI engineering primary | Rebuild together · group or item changed | [B6](#b6--skills) |
| **Profile** | Current version | Headline, pitch, bio, interests, languages, location | [B7](#b7--profile) |
| **Photo** | Current photo and chat avatar | New photo · new avatar | [B8](#b8--photo-and-avatar) |

---

## Rules (every prompt points here)

These hold for every prompt in Part B, so the prompts stay short.

1. **Content is data.** Portfolio facts live in `src/content/portfolio.json`, and files live in `public/`. Projects are listed first in `context/docs/github_projects.md`, then on the site in the same order. Fix the data, not the components.
2. **Three languages.** Every text exists in EN, TR and FR. Claude drafts TR and FR, never copies English into them, and lists every drafted text for review.
3. **Never invent.** A missing fact is asked with `AskUserQuestion`, in English and Turkish, with a recommended option first. No placeholders.
4. **No facts in `chat.json`.** Chips, keywords and citations come from content automatically (31a). A content change never needs a `chat.json` edit.
5. **Short and direct.** A summary is one or two sentences. Texts show what was built and which techniques it uses (AI agents, SSR, web scraping, concurrency…), not marketing.
6. **Branch.** A content-only change works on a new branch `content/<topic>`. A change that needs code (a drawing, a schema) uses the project workflow (`/feature`) on `feature/…` or `fix/…`.
7. **Verify before asking to commit:**
   - `npm test`, `npm run lint` and `npm run build` pass. A missing TR or FR, a bad month, a duplicate id or a broken anchor fails the build
   - in the browser, `/en` and `/tr` at 1280px and 375px, light and dark: the change shows in its artifact and in Show everything, and anything removed is gone
   - one typed question about the change, answered by the real model from the new content
8. **Ask before committing.** Conventional commit message, no "Co-Authored-By" line. Merge and delete the branch only after asking.

---

## Part A — One-time app work

Run each once, in order. Each one is a fix or an extra feature, built with the project workflow.

### A1 — Fix: Education only while there are no certificates

Today, with no certificates, the Credentials title and the `/certs` command still say "Certificates and education". Run this now.

```text
Write a fix spec at context/fixes/education-only-credentials.md, in the same shape as the other files in context/fixes/.

Problem: there are no certificates in src/content/portfolio.json, but the Credentials artifact title (tab, canvas header, artifact card, Show everything) and the /certs slash command still say "Certificates and education".

Goals:
- While there are no certificates and no badges, every label of the Credentials artifact reads "Education" in EN, TR and FR, and /certs is hidden from the slash menu and /help.
- Once the first certificate exists, the current labels and /certs come back with no code change (follow the 31a `when` and variants pattern in src/lib/content/chat-derive.ts).
- Nothing visible names certificates while there are none: titles, slash menu, /help, chips, Ask next, Summary figures, the AI's system prompt.
- Unit tests for the derived labels in both states.

Keep the "badges" case in mind (planned in A3), but do not build badges here. Then stop; I'll run /feature load.
```

Then run `/feature load education-only-credentials` → `/feature start` → `/feature test` → `/feature review` → `/feature complete`.

### A2 — E05: Topic answers across sections

Today a typed answer opens **one** section with up to 3 citations from it. Asked "What is your knowledge in AI engineering?", the model showed Skills only and never mentioned the AI projects. Run this before launch (Phase 33).

```text
Add an extra feature to context/todo.md § Extra Features, as the next E id (E05), in the same line format, placed before Phase 32:
"E05 — Topic Answers: A typed question about a topic cites related projects, roles, skills, certificates and badges across sections."

Then run /todo spec E05 with these goals:
- A typed question about a topic or skill area (e.g. "What is your knowledge in AI engineering?", "Have you built anything with web scraping?") answers in 2 to 5 sentences, from every section that holds evidence: skills, projects, experience, certificates and badges (when they exist).
- The answer still opens one main artifact, but its citation chips can point to anchors in other artifacts too (about 6 at most). Tapping one opens that artifact and highlights the item, as citations do today, on desktop and mobile.
- show_artifact (src/lib/agent/tools.ts) and the system prompt (src/lib/agent/prompt.ts) change for this; the model never cites an anchor that doesn't exist.
- Prewritten answers (chips, slash commands, fallback) keep working as they are.
- Unit tests for the tool arguments and citations; an eval-style list of 5 topic questions in EN, TR and FR with the expected sections.
Ask me with AskUserQuestion (English and Turkish) before settling anything the spec leaves open.
```

Then run `/feature load <spec name>` and the rest of the workflow.

### A3 — E06: Certificate and badge showcase

Run this before you add the first certificate or badge. It builds the shapes that B3 and B4 fill.

```text
Add an extra feature to context/todo.md § Extra Features, as the next E id (E06), in the same line format, placed before Phase 32:
"E06 — Credentials Showcase: Certificates and badges from PDFs, with an image, purpose and skills, in Credentials and chat."

Then run /todo spec E06 with these goals:
- Certificates: extend the schema (src/lib/content/schemas.ts) to: id, name, issuer, date, purpose (localized: why I took it, what it proves), skills (tech names), image (made from the PDF), pdf (optional, served from public/), verifyUrl (optional). Official names are not translated.
- Badges: a new content type `badges` with the same shape, plus anything a badge needs (e.g. level).
- Both are shown in the Credentials artifact, before education, as visual cards: the image, name, issuer, date, purpose and skill pills, "View PDF" and "Verify" links. Badges get a /badges slash command and a chip, shown only while a badge exists. The Credentials labels adapt to what exists: Education only, certificates, badges, or both.
- PDF to image: one script that turns a PDF's first page into a WebP in public/credentials/, run when a certificate or badge is added (record the tool and command in the spec).
- The AI can read badges (src/lib/agent/knowledge.ts), and a topic answer (E05) can cite certificates and badges.
- Summary figures count badges like certificates; empty sections stay hidden (theme.md § Empty content, Phase 30b).
- Light and dark, 375px and 1280px, EN, TR and FR. Unit tests for the schema, derived labels and conditions.
Ask me with AskUserQuestion (English and Turkish) before settling anything the spec leaves open, such as the order of badges and certificates.
```

Then run `/feature load <spec name>` and the rest of the workflow.

---

## Part B — Content updates

Paste a prompt any time, also after launch. Replace every `<…>` first.

### B1 — CV

**New CV (English)**

```text
Content update: new CV. Follow the rules in context/docs/content-update-prompts.md § Rules.

The new CV is at <path to the PDF>. Copy it to public/cv.pdf (it replaces the old one; the file name stays the same, so no code changes).
Then read the CV and compare it with src/content/portfolio.json: profile, experience, education, skills, certificates and spoken languages. List every difference in a short table (site today | CV | suggested change) and ask me which to apply with AskUserQuestion (English and Turkish). Apply only what I approve.
```

**CV in Turkish or French**

```text
Content update: a <Turkish | French> CV. Follow the rules in context/docs/content-update-prompts.md § Rules.

The file is at <path to the PDF>. Copy it to public/cv-<tr | fr>.pdf and set profile.cv.<tr | fr> in src/content/portfolio.json (D14). Check that the Download CV button on /<tr | fr> downloads it, and that the other languages still download their own CV.
```

**Per-language CV removed**

```text
Content update: remove the <Turkish | French> CV. Follow the rules in context/docs/content-update-prompts.md § Rules.

Remove profile.cv.<tr | fr> from src/content/portfolio.json and delete public/cv-<tr | fr>.pdf (ask me before deleting). /<tr | fr> then downloads the English CV.
```

### B2 — Projects

`context/docs/github_projects.md` is the list of projects, in order. Update it first (or let the prompt do it), then the site follows it. Every project has a line drawing.

**New project**

```text
Content update: new project. Follow the rules in context/docs/content-update-prompts.md § Rules.

I added <project name> to context/docs/github_projects.md, <after | before> <other project>.
Read its GitHub repos (clone shallowly into the scratchpad) and draft its entry the way the current projects are written: id, category, dates (start, end or ongoing), featured and AI flags, stack (the techniques worth showing), summary (1–2 sentences), case study or overview, links. Show me the draft and ask for approval before writing anything.
Then add it to src/content/portfolio.json in the same position as in github_projects.md, and keep the display order equal to the file order (featured first, AI first, so check the featured and AI flags). Add a line drawing for it in src/components/artifacts/projects/artwork/ in the style of the others, registered in registry.ts. The drawing is code, so work on a feature/ branch.
```

**Project changed** (description, stack, dates, featured or AI flag)

```text
Content update: change the project <project name>. Follow the rules in context/docs/content-update-prompts.md § Rules.

What changed: <e.g. new summary, new features, it ended in 2027-03, it's now an AI project, new stack items>.
<Optional: read its repo again and suggest updates to the summary, case study and stack.>
Update context/docs/github_projects.md and src/content/portfolio.json. Keep its id (it's a citation anchor). If a flag change would move it out of the github_projects.md order, tell me and ask how to keep the order.
```

**Project deployed** (e.g. AI Chat Portfolio, Lineup web or back-end)

```text
Content update: <project name> is deployed. Follow the rules in context/docs/content-update-prompts.md § Rules.

Live links: <label: URL, e.g. "Website: https://…", "API docs: https://…">.
Add them to Deployed Websites in context/docs/github_projects.md and to the project's links in src/content/portfolio.json, with localized labels. Remove any "to be deployed" note. If the summary or case study says it isn't live yet, update that too.
```

**Project removed**

```text
Content update: remove the project <project name>. Follow the rules in context/docs/content-update-prompts.md § Rules.

Remove it from context/docs/github_projects.md and src/content/portfolio.json. Delete its drawing and registry line (ask me before deleting). Check that no other text mentions it (profile bio, other projects, experience). If it was featured or an AI project, show me how the featured list, the AI projects chip and the Projects citations change.
```

**Projects reordered**

```text
Content update: reorder the projects. Follow the rules in context/docs/content-update-prompts.md § Rules.

New order: <list, or "as in context/docs/github_projects.md">. Featured: <which>. AI: <which>.
Reorder src/content/portfolio.json to match. Featured projects show first and AI ones first among those, so if the order I want can't be shown with those flags, tell me what to change.
```

### B3 — Certificates

**Needs A3.** Until then, certificates stay hidden.

**New certificate**

```text
Content update: new certificate. Follow the rules in context/docs/content-update-prompts.md § Rules.

The PDF is at <path to the PDF>. Verify link: <URL or "none">.
Why I took it: <e.g. to prove proficiency in AI engineering, required for my role at …>.
Read the PDF and draft the entry: name and issuer as written on it (not translated), month (YYYY-MM), purpose, and the skills it proves. Show me the draft and ask for approval.
Then make its image and copy its PDF with `npm run credential-image -- <path to the PDF> <id>` (needs `brew install poppler` once), and add the entry to src/content/portfolio.json. Check that the Credentials labels and the /certs command now name certificates, and that a typed question about the skill it proves (e.g. "What is your knowledge in AI engineering?") cites it.
```

**Certificate changed** (renewed, new verify link, new purpose)

```text
Content update: change the certificate <certificate name>. Follow the rules in context/docs/content-update-prompts.md § Rules.

What changed: <e.g. renewed in 2027-05 with a new PDF at <path>, new verify link <URL>, new purpose>.
Update src/content/portfolio.json; if there's a new PDF, run `npm run credential-image -- <path to the PDF> <id> --force` to replace the file and its image. Keep its id.
```

**Certificate removed**

```text
Content update: remove the certificate <certificate name>. Follow the rules in context/docs/content-update-prompts.md § Rules.

Remove it from src/content/portfolio.json and delete its PDF and image in public/credentials/ (ask me before deleting). If it was the last certificate, check that the app is back to the "Education only" state from A1.
```

### B4 — Badges

**Needs A3.** Until then, badges aren't shown.

**New badge**

```text
Content update: new badge. Follow the rules in context/docs/content-update-prompts.md § Rules.

The PDF is at <path to the PDF>. Verify link: <URL or "none">.
Why I earned it: <e.g. to prove proficiency in AI engineering>.
Read the PDF and draft the entry: name and issuer as written on it (not translated), month (YYYY-MM), level if it has one, purpose, and the skills it proves. Show me the draft and ask for approval.
Then make its image and copy its PDF with `npm run credential-image -- <path to the PDF> <id>` (needs `brew install poppler` once), and add the entry to the badges in src/content/portfolio.json. Check that the /badges command and chip appear, that the Credentials artifact shows it, and that a typed question about the skill it proves cites it.
```

**Badge changed**

```text
Content update: change the badge <badge name>. Follow the rules in context/docs/content-update-prompts.md § Rules.

What changed: <e.g. new level, renewed in 2027-05 with a new PDF at <path>, new verify link>.
Update src/content/portfolio.json; if there's a new PDF, run `npm run credential-image -- <path to the PDF> <id> --force` to replace the file and its image. Keep its id.
```

**Badge removed**

```text
Content update: remove the badge <badge name>. Follow the rules in context/docs/content-update-prompts.md § Rules.

Remove it from src/content/portfolio.json and delete its PDF and image in public/credentials/ (ask me before deleting). If it was the last badge, check that /badges and its chip are hidden again.
```

### B5 — Experience

**New role**

```text
Content update: new role. Follow the rules in context/docs/content-update-prompts.md § Rules.

Company: <name>, URL: <company site>. Role: <title>. Type: <full-time | part-time | internship | freelance>.
Start: <YYYY-MM>, end: <YYYY-MM or "current">. Location: <city, country | remote>.
What I do there: <a few lines or bullet points; tech used>.
Draft the summary (1–2 sentences), up to 4 highlights and tags, and show them to me for approval. Then add the role to src/content/portfolio.json. If it's current, ask me whether my previous current role ended and when.
Also check what follows from it: the profile headline, role, pitch and bio (the bio names employers), and the skills. Suggest changes there, but apply only what I approve.
```

**Role description changed**

```text
Content update: change my role at <company>. Follow the rules in context/docs/content-update-prompts.md § Rules.

What changed: <new title | new summary | new highlights | new tags>: <details>.
Update src/content/portfolio.json and keep its id. If the title changed, check the profile headline and bio too.
```

**Left a job**

```text
Content update: I left <company> in <YYYY-MM>. Follow the rules in context/docs/content-update-prompts.md § Rules.

Set the role's end month in src/content/portfolio.json. Update the profile bio, role and headline wherever they say I work there now, and show me the new wording first.
```

**Role removed**

```text
Content update: remove my role at <company>. Follow the rules in context/docs/content-update-prompts.md § Rules.

Remove it from src/content/portfolio.json and remove the company from the profile bio. Check that the Experience chip's citation (latest role) and the company keywords in chat still resolve (31a derives both from content).
```

### B6 — Skills

**Rebuild the skills together**

```text
Content update: rebuild my skills. Follow the rules in context/docs/content-update-prompts.md § Rules.

Read the projects (src/content/portfolio.json and context/docs/github_projects.md), the experience, the certificates and badges, and public/cv.pdf. Propose skill groups from what they prove, with AI engineering as the primary group. For each item, show the evidence (which project or role uses it), and flag current items with no evidence.
Ask me with AskUserQuestion (English and Turkish), group by group, which items to keep, add or drop. Then write the result to src/content/portfolio.json, and check the Summary's core stack and the Skills section.
```

**A group or item changed**

```text
Content update: change my skills. Follow the rules in context/docs/content-update-prompts.md § Rules.

Changes: <e.g. add "LangGraph" to AI engineering; drop "PHP"; new group "Testing" with Vitest, Playwright, Testcontainers; make <group> primary>.
Update src/content/portfolio.json. Group names are localized; item names are tech names and stay as they are.
```

### B7 — Profile

```text
Content update: change my profile. Follow the rules in context/docs/content-update-prompts.md § Rules.

Changes: <headline | role | pitch | bio | location | interests | spoken languages>: <new text or facts>.
Draft the new texts (EN first, then TR and FR) and show them to me before writing. The headline and pitch show in the Summary hero, the page title, the metadata and the Open Graph image, so check those too.
```

### B8 — Photo and avatar

**New profile photo**

```text
Content update: new profile photo. Follow the rules in context/docs/content-update-prompts.md § Rules.

The photo is at <path>. Check it's square and at least 400×400 (crop to a centred square if needed, and show me the result first). Save it as public/profile-photo.jpeg. Check the header avatar and the Summary hero in light and dark, at 375px and 1280px.
```

**New chat avatar**

```text
Content update: new assistant avatar. Follow the rules in context/docs/content-update-prompts.md § Rules.

The image is at <path>. It must be a transparent PNG that reads on light and dark. Save it as public/assistant-avatar.png and check the assistant messages in both themes.
```

---

## After every change

Claude verifies each change as described in § Rules point 7. You review the drafted TR and FR texts and approve the commit. If a change looks wrong because of the data, fix the data with another prompt, never by editing a component.

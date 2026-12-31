# Restructure Guide

How to tidy the codebase before Phase 32 without changing what the app does. Follow the steps in order. Each tool runs **once**.

| Order | Tool | Edits files? | Parallel? |
| ----- | ---- | ------------ | --------- |
| 1 | `code-scanner` and `refactor-scanner` | No, they only report | **Yes, together** |
| 2 | You approve findings, Claude applies them in small batches | Yes | No |
| 3 | `/cleanup run` | Yes, after you pick items | No, and always last |

The cleanup goes last because step 2 can leave unused files, imports and message keys behind, and outdated docs.

## Which files

| Tool | Target | Why |
| ---- | ------ | --- |
| `code-scanner` | `src/lib/agent`, `src/app/api`, `src/hooks`, `src/components/chat`, `src/components/workspace` | The endpoint, timers and interactive parts: where bugs, leaks and slow renders can hide |
| `refactor-scanner` | `src/lib/content`, `src/lib/chat`, `src/components/artifacts` | The largest logic files and 48 similar card and section files: where code repeats |
| `/cleanup run` | Whole repo | It checks unused files, translations and docs, which only works on everything |

**Skip in both scanners:** tests, `src/content`, `messages`, `src/components/ui`, `src/components/dev`, `src/app/dev`, `src/i18n`, `src/lib/theme`, `src/lib/seo`, `src/lib/layout`. They are data, dev-only or small.

## Step 0: Save the "before" state

In a terminal at the project root. Keep this terminal open, because `snap` exists only there.

```bash
git switch -c chore/restructure

snap() {
  mkdir -p "$1"
  for l in en tr fr; do
    perl -0pe 's/<script\b.*?<\/script>//gs; s/<link\b[^>]*>//g; s/></>\n</g' \
      ".next/server/app/$l.html" > "$1/$l.html"
  done
}

npm run lint && npm test && npm run build && snap /tmp/portfolio-before
```

`snap` saves the built page in all three languages, with every section, text and style class. All three commands must pass before you go on.

## Step 1: Run both scanners together

Paste this into Claude Code as one message:

```text
Run these two subagents in parallel, once each. They only report; do not edit anything.

1. code-scanner on: src/lib/agent, src/app/api, src/hooks, src/components/chat, src/components/workspace
2. refactor-scanner on: src/lib/content, src/lib/chat, src/components/artifacts

Tell both:
- Skip *.test.ts files.
- The project does have one backend, POST /api/chat (src/lib/agent, src/app/api/chat). Ignore "no backend" in your instructions.
- Report at most 10 findings each, only ones worth a change.

Then check each finding against the code, drop the wrong ones, and give me one numbered list with: file, problem, fix, risk, and whether it changes behavior.
```

## Step 2: Approve and apply

1. Reply with the numbers you want. **Leave out anything that changes behavior**, and handle it later as its own fix.
2. Then paste, with your numbers filled in:

```text
Apply items <numbers> in small batches, one topic per batch.
Do not change visible text, class names, markup, ARIA attributes, or the model's prompt and tool descriptions.
After each batch run: npx tsc --noEmit, npm run lint, npm test. Stop if one fails.
Do not edit a test to make it pass unless the code it tests was moved or renamed.
Ask me before each commit, and leave .claude/settings.json out.
```

3. After the last batch, run the page check from step 4.

## Step 3: Clean up

```text
/cleanup run
```

It lists its findings and asks which to fix. Approve unused files and imports, unused message keys, long comments and outdated docs. Look at each file before you agree to delete it.

## Step 4: Confirm nothing changed

**Automatic check**, in the same terminal as step 0:

```bash
npm run lint && npm test && npm run build && snap /tmp/portfolio-after \
  && diff -r /tmp/portfolio-before /tmp/portfolio-after && echo "SAME PAGES"
```

- **`SAME PAGES`:** the built page is identical in EN, TR and FR.
- **Any lines printed:** the page changed. Undo or fix that batch.
- **Tests:** there should be at least 911, unless you approved removing unused code together with its tests.

**By hand**, because the page check doesn't cover clicks or live answers. Run `npm run dev` and open http://localhost:3000/en:

- [ ] Tap the **Projects** chip: steps run, the reply streams, and the See more row appears
- [ ] Click **See more in Projects**, then a tag: the right side opens and jumps to the item
- [ ] Type `What is your name?`: only the reply, with no row
- [ ] Type `Tell me about Lineup`: a row with a **Lineup** tag
- [ ] Hide and show the chat (`⌘\`), then drag the divider
- [ ] At 375px wide: a See more link opens the sheet, and Esc closes it
- [ ] Switch to dark and to Türkçe: both work, and nothing flashes on reload

## Step 5: Finish

```text
Commit what is left, merge chore/restructure into main, delete the branch and push. Ask me before each step.
```

Then continue with `/todo spec 32`.

**To undo everything** before merging: `git switch main`. Your work stays on the branch, and `main` is untouched as long as every batch was committed.

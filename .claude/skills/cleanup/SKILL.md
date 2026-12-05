---
name: cleanup
description: Clean up project housekeeping tasks (add "run" to execute fixes)
argument-hint: run|check
---

Review the codebase for cleanup tasks:

1. Make sure that @context/todo.md is in order: completed `- [x]` lines (phases and fixes) sit above every incomplete line, in the order they were finished, and only Phase, Extra (`E01`…) and Fix lines are checkboxes
2. Make sure @context/current-feature.md holds no history and only the feature in progress (or the empty template)
3. Find long comment blocks for a statement (more than 1 line or 75 characters)
4. Find unnecessary console.log statements in src/
5. Find unused imports
6. Check for stale TODO comments in code (content `TODO` fields in `src/content/` are tracked by Phase 31, not here — just list how many remain)
7. Find orphaned/unused files, including unused content fields and images in `public/`
8. Check that context files match actual project state (structure, stack, commands, open decisions already settled in code)
9. If `.env*` files exist, check that `.env.production` has the same variables (not always the same value) as `.env`. If something is missing, tell me.
10. Find `@ts-ignore` comments that might be stale
11. Compare `messages/en.json`, `tr.json` and `fr.json`: missing keys, extra keys, and keys no code uses
12. Find localized content fields where `tr` or `fr` is empty or identical to `en` (likely untranslated; proper nouns excepted)
13. Find visible text hardcoded in components (should be in `messages/`)

**Mode: $ARGUMENTS**

If no argument or argument is "check":

- Only report findings, don't modify anything
- List what WOULD be cleaned up

If the argument is "run" or "fix":

- First, report all findings with numbered items
- Then ask: "Which items would you like me to fix? (enter numbers like 1,3,5 or 'all' or 'none')"
- Wait for user response before making any changes
- Only fix the items the user specifies
- Report what you changed

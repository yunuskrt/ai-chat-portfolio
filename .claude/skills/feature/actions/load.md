# Load Action

1. Check $ARGUMENTS (after "load"):
   - If it looks like a filename (single word, no spaces): Look for `context/features/{name}.md` OR `context/fixes/{name}.md`
   - If it's multiple words: Use as inline feature description, generate goals
   - If empty: Error - "load" requires a spec filename or feature description

2. If current-feature.md already holds a feature that is not Completed, show it and ask before replacing it

3. Update current-feature.md:
   - Update H1 heading to include feature name (e.g., `# Current Feature: Phase 12 — Split Workspace Layout`)
   - Write goals as bullet points under ## Goals
   - Copy any extra spec sections (states, contract, out of scope) between Goals and Notes
   - Write any additional notes/context under ## Notes, including the spec's file path so `complete` can find it
   - Set Status to "Not Started"
   - Never add a History section

4. Confirm spec loaded and show the feature summary

# Review Action

1. Read current-feature.md to understand the goals
2. Review all code changes made for this feature (`git diff main`)
3. Check for:
   - ✅ Goals met
   - ❌ Goals missing or incomplete
   - ⚠️ Code quality issues or bugs
   - 📏 Breaks of `context/coding-standards.md` (template, one component per file, `@/` imports, comments, content in components)
   - 🌐 Text added in only one language, hardcoded UI copy, links dropping the locale prefix
   - 🌗 Screens not checked in both light and dark, raw colours instead of tokens
   - 📝 Deviations from the spec not yet recorded under `## Notes`
   - 🚫 Scope creep (code beyond goals)
4. For UI work, suggest running the `ui-reviewer` agent; for larger diffs, `code-scanner` and `convention-auditor`
5. Final verdict: Ready to complete or needs changes

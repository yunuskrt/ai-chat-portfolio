# Custom Subagents

Custom Claude Code subagents used in this project for automated code analysis and review. They live in `.claude/agents/` and are read-only: they report, and changes happen only after you approve them.

- `code-scanner.md` - Scans the codebase for security, performance and code quality issues
- `convention-auditor.md` - Read-only audit of one component per file, the component template, export style, imports and comment length
- `refactor-scanner.md` - Identifies duplicated logic and code that can be broken up or extracted
- `ui-reviewer.md` - Reviews the UI/UX in a Playwright browser (desktop and mobile, light and dark) and gives feedback on design, usability and accessibility

All of them check against `context/coding-standards.md`; `ui-reviewer` also uses `context/theme.md`.

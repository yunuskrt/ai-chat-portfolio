# Skills

Custom Claude Code skills (slash commands) used in this project. They live in `.claude/skills/`. Each skill has its own subfolder with a `SKILL.md` file, and longer actions are split into `actions/`.

- `feature/` - Main workflow command for loading, starting, reviewing, testing, manual testing, explaining and completing features
- `todo/` - Tracks build phases in `context/todo.md` - current phase, marking done, remaining work, reordering and writing phase specs
- `cleanup/` - Runs housekeeping tasks like finding unused imports, stale TODOs, orphaned files and context drift

Typical loop for one phase:

```text
/todo spec → /feature load <spec> → /feature start → /feature test → /feature review → /feature complete
```

`/feature complete` records the finished work in `context/todo.md`; `context/current-feature.md` never keeps history.

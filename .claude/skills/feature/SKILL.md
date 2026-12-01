---
name: feature
description: Manage current feature workflow - load, start, review, test, manual-test guide, explain or complete
argument-hint: load|start|review|test|manual [run]|explain|complete
---

# Feature Workflow

Manages the full lifecycle of a feature from spec to merge.

## Working Files

@context/current-feature.md — the feature in progress only. It keeps **no history**.
@context/todo.md — where finished work is recorded (by `complete`, never by hand during a feature)

### File Structure

current-feature.md has these sections:

- `# Current Feature` - H1 heading with feature name when active (e.g. `# Current Feature: Phase 12 — Split Workspace Layout`)
- `## Status` - Not Started | In Progress | Completed
- `## Goals` - Bullet points of what success looks like
- `## Notes` - Additional context, constraints, deviations, or details from spec
- Extra sections copied from the spec (`## States`, `## Out of Scope`…) sit between Goals and Notes

## Task

Execute the requested action: $ARGUMENTS

| Action     | Description                                                       |
| ---------- | ----------------------------------------------------------------- |
| `load`     | Load a feature/fix spec or inline description                     |
| `start`    | Begin implementation, create branch                               |
| `review`   | Check goals met, code quality, standards                          |
| `test`     | Write unit tests for testable logic (chat engine, content, utils) |
| `manual`   | Write a manual-testing guide; `manual run` follows it             |
| `explain`  | Document what changed and why                                     |
| `complete` | Commit, merge, push, record in todo.md, reset                     |

See [actions/](actions/) for detailed instructions.

If no action provided, explain the available options.

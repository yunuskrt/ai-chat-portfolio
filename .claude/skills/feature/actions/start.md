# Start Action

1. Read current-feature.md - verify Goals are populated
2. If empty, error: "Run /feature load first"
3. If the spec is a manual phase (title ends in `(manual)`), do not create a branch: list what the developer must provide, wait, then verify it and continue from step 6
4. Set Status to "In Progress"
5. Create and checkout the branch (derive name from H1 heading): `fix/<name>` when the loaded spec lives in `context/fixes/`, otherwise `feature/<name>`
6. List the goals, then implement them one by one, following `context/coding-standards.md`
7. Record any departure from the spec under `## Notes` as it happens (see "Specs Track Reality" in `context/ai-interaction.md`)

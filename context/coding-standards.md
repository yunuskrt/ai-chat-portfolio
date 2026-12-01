# Coding Standards

The single source of coding rules for this project. Rules live here once; other context files and agents point here instead of restating them.

## Boundaries

One Next.js app. Three layers, kept apart:

```text
src/content/     data: every portfolio fact and every prewritten answer (JSON)
src/lib/         logic: content loading and validation, the chat reducer and matcher (pure TS)
src/components/  presentation: renders what lib/ and content/ provide
```

- **Content is data, not code.** No fact, figure, label of a project, or chat reply is written inside a component. Fixed UI copy (button labels, empty states) may live in components.
- **Only `src/lib/content/` reads `src/content/`.** Components receive typed content through props from the page, never by importing JSON.
- **The chat engine is pure.** `src/lib/chat/` has no React, no DOM, no timers that decide state; hooks drive it. Timing values (step delay, word interval) are named constants there.
- **No runtime network calls** for content or answers. If a later phase adds one, it goes behind a single module in `src/lib/`, never inside a component.

## Structure

```text
src/
  app/[route]/page.tsx          pages (the workspace is app/page.tsx)
  app/dev/                      dev-only preview routes
  components/[feature]/         components (workspace, chat, artifacts)
  components/ui/                kit parts
  components/dev/               dev-only helpers
  content/                      portfolio.json, chat.json
  hooks/                        custom hooks (use-copilot.ts …)
  lib/content/                  schemas.ts, load.ts, derived figures
  lib/chat/                     reducer.ts, matcher.ts, timing.ts
  types/[feature].ts            non-content types
  app/globals.css               Tailwind v4 and @theme
```

## TypeScript

- Strict mode enabled.
- No `any` types. Use proper typing or `unknown`.
- Define types for component props, content shapes and chat state.
- Use type inference where obvious; use explicit types where it improves clarity.
- Prefer `type` for simple composition and `interface` where extension is useful.
- Use `async/await` for asynchronous operations.
- Content types come from `z.infer` on the Zod schemas in `src/lib/content/schemas.ts`, never hand-written alongside a schema. Two definitions of one shape drift.
- Unions over flags: `ArtifactId` and message kinds are string-literal unions, switched exhaustively.

## Imports

- All custom/internal imports must use the `@/` alias (e.g. `import { Button } from '@/components/ui/button'`).
- Relative imports (`./`, `../`) for internal app code are **not accepted** — rewrite them as `@/` imports.
- This applies to all internal code: components, hooks, lib/utils, types, content.
- External package imports (npm packages) are unaffected and stay as normal package imports.

## Comments

- Avoid unnecessary comments; do not add comments to explain each statement written by AI.
- Do not add large block comments (e.g. `/** ... */`) that explain what the code does.
- Code should be self-explanatory through clear naming and structure — don't narrate the implementation.
- Add a comment only when it's genuinely necessary for readability (e.g. a non-obvious rule, workaround, or edge case) — not as a default habit.
- When a comment is needed, use a short single-line `//` comment. Keep it brief — no multi-line or paragraph-style comments.
- For a single statement, a comment should not exceed one line or 75 characters.
- JSX comments: single-line `{/* … */}` are fine inside markup; the 75-character limit still applies.

## Naming

- Components: PascalCase (`ArtifactCard.tsx`)
- Component CSS modules: kebab-case (`artifact-card.module.css`)
- Hooks: `use-` kebab-case files exporting camelCase hooks (`use-copilot.ts` → `useCopilot`)
- Other files: match their purpose; use kebab-case where appropriate.
- Functions: camelCase.
- Constants: SCREAMING_SNAKE_CASE.
- Types/Interfaces: PascalCase with no prefix.
- Booleans read as assertions: `isBusy`, `hasTabs`, `canSend`.
- Content `id`s are kebab-case and stable; they are used as anchors.

## React

- Functional components only; no class components.
- Use hooks for state and side effects.
- Keep components focused on one responsibility.
- Extract reusable logic into custom hooks.
- Avoid unnecessary client components.

### Component and Page Structure

Every React component and Next.js page must follow this basic structure:

```tsx
import React from 'react'
import styles from './test-component.module.css'

type Props = {}

const TestComponent = ({}: Props) => {
  return (
    ...
  )
}

export default TestComponent
```

The following must exist in every component/page:

```tsx
import React from 'react';

type Props = {};

const ComponentName = ({}: Props) => {};
```

- Keep the `Props` type even when the component currently has no props.
- In a client component, `'use client'` stays the first line and `import React from 'react'` follows it. In every file `React` is the first import, and any other `react` names join it: `import React, { useState, type ReactNode } from 'react'`.
- `'use client'` stays only on files that need it (hooks, events, browser APIs, animated components); a split part with plain markup only drops it. It marks a client boundary, so a file that only client components import needs none, and a split part never gains a directive its parent didn't have.
- **One component per file.** A component used only by its parent moves into a subfolder named after the parent in kebab-case: `chat/Composer.tsx` stays, and its parts go to `chat/composer/SlashMenu.tsx`, `chat/composer/SuggestionChips.tsx`… A component other files also use stays top-level in the folder as its own file (`artifacts/SectionCard.tsx`).
- **Exempt:** `src/components/ui/` (copied kit parts such as `Card`, `CardHeader`), `src/components/dev/` and `src/app/dev/` may keep several components in one file. Each still follows the template (arrow const and a props type) but uses **named** exports, as a file can have only one default. A bare `Props` can't repeat in one file, so where a file holds several components each names its own `<Name>Props`; a single-component file uses `Props`.
- Non-component exports (constants, types) stay named exports, beside the component's default export.
- **Props types other files import** (`ArtifactCardProps`) stay exported under their name, and the file adds `type Props = <thatType>`.
- **Union or generic props** keep a single `props` parameter instead of destructuring, as destructuring a union loses narrowing (a `Message` that is user or assistant). A generic component carries its parameter on the arrow: `const List = <T,>(props: Props<T>) => …`.
- **Split parts share class constants** through a sibling `styles.ts` in the parts' subfolder (`chat/composer/styles.ts`), never by importing them back from the parent. Shared values that aren't classes (a transition, a config) go to a sibling `shared.ts`, and a value only one file uses stays in that file. Constants two parents share go to the folder's own `styles.ts` or `shared.ts`. A hook one part uses moves with that part; a hook two files share goes to `src/hooks/`. A file left with no component after a split moves its constants into that subfolder and is deleted.
- Replace `ComponentName` with the actual component name.
- Use the component's actual CSS module only when custom CSS is required.
- Do not import a CSS module if the component does not use custom CSS.

Because `type Props = {}` would otherwise be rejected by `@typescript-eslint/no-empty-object-type`, that rule is configured with `allowObjectTypes: "always"` in `eslint.config.mjs`. The `react-jsx` transform doesn't need `import React`, so `@typescript-eslint/no-unused-vars` ignores that one name (`varsIgnorePattern: "^React$"`). Don't "fix" the empty `Props` type or drop the `React` import to satisfy a linter — the template wins.

## Next.js

- Server components by default.
- Only use `'use client'` when interactivity, hooks, browser APIs, or another client-only requirement is needed.
- `app/page.tsx` is a Server Component: it loads content once through `src/lib/content/` and passes it to the client workspace.
- The workspace is **one route**. Artifacts, tabs and the sheet are state inside it, not route changes (artifact URLs: open decision D08).
- Route Handlers only for genuine web needs (`robots`, `sitemap`, OG image). They are not used for chat answers.
- Use `next/font` for fonts and `next/image` for images. Static files (CV, photo) live in `public/`.
- Follow the bundled Next.js docs referenced by `AGENTS.md`; avoid deprecated APIs.

## Content Layer

- `src/lib/content/schemas.ts` holds one Zod schema per content shape (see project-overview § Data Models).
- `src/lib/content/load.ts` parses the JSON files with those schemas at build and exports typed content. Invalid content throws, so the build fails, never the page.
- Derived values (project count, sorted featured projects, date labels) are helpers in `src/lib/content/`, unit tested.
- Chat intents are validated too: every `artifact` and citation `anchor` must exist in the content. A test checks it.

## State

- **One pure reducer** (`src/lib/chat/reducer.ts`) owns workspace state: messages, tabs, active tab, busy flag, sheet. **`useCopilot`** wraps it with `useReducer` and runs the timed sequence (steps → words → artifact).
- No store library and no server-data library.
- Timers live only in the hook and are cleared on unmount and when a new answer starts.
- Nothing is persisted, except a theme preference if D07 adds a toggle.

## Styling

- Tailwind CSS v4 is the primary styling solution.
- Do not create `tailwind.config.ts` or `tailwind.config.js`.
- Configure Tailwind v4 through CSS and `@theme` in `src/app/globals.css`, with tokens from `theme.md`.
- Use the kit in `src/components/ui/` where applicable (kit choice: D01), restyled to the theme.
- No inline styles. Exception: a value known only at run time, or an animation value, may use `style=`. Anything static goes in classes.
- Use CSS Modules for component-specific custom CSS when Tailwind and the kit are insufficient.
- CSS Modules must be colocated with the component.

Example v4 configuration:

```css
@import 'tailwindcss';

@theme {
  --color-primary: oklch(50% 0.2 250);
}
```

### CSS Module Naming

For a component:

```text
src/components/test/TestComponent.tsx
src/components/test/test-component.module.css
```

Use:

```tsx
import styles from './test-component.module.css';
```

CSS module filenames must use `<component-name>.module.css` with kebab-case.

- Do not create a CSS module unless custom styles are actually needed.
- Prefer Tailwind for layout, spacing, colors, responsive behavior, and common styling.

## Motion & Accessibility

- Every animation has a reduced-motion path: agent steps and streaming show their final state at once; transitions become instant.
- The message stream is an `aria-live="polite"` region; the full reply is announced once, not word by word.
- Every control is reachable by keyboard with a visible focus state; the slash menu and the sheet handle ↑ ↓ Enter Esc.
- The bottom sheet traps focus while open and returns focus to the card that opened it.
- Colour is never the only cue.

## Error Handling

- Handle expected errors explicitly.
- Use `try/catch` around browser APIs that can refuse (clipboard, storage).
- Show user-friendly feedback in the UI; do not expose stack traces or internal details.
- **Never fail silently on a chat action.** Unmatched input gets the fallback reply; a refused copy shows the address instead; a send while busy is visibly disabled, not dropped.
- Content errors fail the build (see Content Layer), never the visitor's page.

## Validation

- Content files are validated with Zod at build.
- User input is plain text: trimmed, matched, rendered as text. Never `dangerouslySetInnerHTML` for it.
- Reply formatting (`**bold**`) is parsed into React elements, not HTML strings.

## Testing

- Unit tests cover **utilities, content schemas, the chat reducer and the matcher** — not components or pages.
- `src/lib/chat/` is **mandatory** coverage: matching order, slash commands, fallback, tab open/close/activate, busy state.
- Colocate tests as `*.test.ts` next to the code under test. Vitest, Node environment, no network.
- Flows (chip → steps → artifact, mobile sheet, Show everything) are Playwright tests in `e2e/` (Phase 29).

## Code Quality

- No commented-out code unless specifically required.
- No unused imports, variables, or dead code.
- No `console.log` left in `src/`.
- Keep functions focused and preferably under 50 lines when practical.
- Avoid unnecessary abstractions.
- Prefer composition over duplication.
- No magic numbers: timings, breakpoints and sizes are named constants or theme tokens.
- Keep content, logic and presentation separated (see Boundaries).

## Security

- No secrets in the repo or the client bundle. Anything `NEXT_PUBLIC_` is public. The MVP needs no environment variables.
- External links open with `rel="noopener noreferrer"`.
- `dangerouslySetInnerHTML` only for JSON-LD built from content, serialized with `JSON.stringify`.
- Personal data shown (email, phone) is only what the content file explicitly contains (phone: D06).

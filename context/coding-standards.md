# Coding Standards

The single source of coding rules for this project. Rules live here once; other context files and agents point here instead of restating them.

## Boundaries

One Next.js app. Three layers, kept apart:

```text
src/content/     data: every portfolio fact and every prewritten answer (JSON)
src/lib/         logic: content loading and validation, the chat reducer and matcher (pure TS)
src/components/  presentation: renders what lib/ and content/ provide
```

- **Content is data, not code.** No fact, figure, label of a project, or chat reply is written inside a component.
- **No visible text in components.** Fixed UI copy (button labels, empty states, aria-labels) comes from `messages/{en,tr,fr}.json` through next-intl. Only proper nouns, tech names and identifiers may be literal.
- **Only `src/lib/content/` reads `src/content/`.** Components receive typed content through props from the page, never by importing JSON.
- **The chat engine is pure.** `src/lib/chat/` has no React, no DOM, no timers that decide state; hooks drive it. Timing values (step delay, word interval) are named constants there.
- **One runtime network call: the chat endpoint** (E04). The server side lives in `src/lib/agent/` (`server-only`) behind `src/app/api/chat/route.ts`; the client calls it from one module (`src/lib/agent/client.ts`, E04c), never inside a component. Content is never fetched at runtime. The server itself calls only OpenAI, the counter store and Sentry (alerts, E08).

## Structure

```text
messages/                       en.json, tr.json, fr.json (UI copy, same keys in all three)
e2e/                            Playwright tests (*.spec.ts) and their helpers in support/
src/
  app/[locale]/page.tsx         the workspace; every public route sits under [locale]
  app/[locale]/layout.tsx       sets <html lang>, theme script, next-intl provider
  app/dev/                      dev-only preview routes (English only)
  i18n/                         routing.ts (locales, default, prefix), request.ts
  components/[feature]/         components (workspace, chat, artifacts)
  components/ui/                kit parts
  components/dev/               dev-only helpers
  content/                      portfolio.json, chat.json
  hooks/                        custom hooks (use-copilot.ts …)
  lib/content/                  schemas.ts, load.ts, derived figures
  lib/chat/                     reducer.ts, matcher.ts, timing.ts
  lib/agent/                    server-only model layer (env, prompt, tools, loop, outcome, alerts); protocol.ts shared; client.ts and stream-answer.ts run in the browser
  lib/layout/                   split and view rules
  lib/seo/                      site URL, metadata, hreflang, JSON-LD
  lib/theme/                    theme preference, contrast helpers
  app/api/chat/route.ts         the chat endpoint
  types/[feature].ts            non-content types
  app/globals.css               Tailwind v4 and @theme
  instrumentation.ts            reports uncaught server errors (E08)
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
- `app/[locale]/page.tsx` is a Server Component: it loads content once through `src/lib/content/`, resolves it for the locale and passes plain strings to the client workspace.
- The workspace is **one route**. Artifacts, tabs and the sheet are state inside it, not route changes (artifact URLs: open decision D08).
- Route Handlers only for genuine web needs (`robots`, `sitemap`, OG image) and the one chat endpoint, `POST /api/chat` (E04), which streams NDJSON. It sets `maxDuration` but no `runtime` export (Cache Components rejects it).
- Use `next/font` for fonts and `next/image` for images. Static files (CV, photo) live in `public/`.
- Follow the bundled Next.js docs referenced by `AGENTS.md`; avoid deprecated APIs.

## Internationalization

- Locales: `en` (default), `tr`, `fr`, declared once in `src/i18n/routing.ts`. Every public route is prefixed; `/` redirects using the remembered cookie, then `Accept-Language`, then `en`.
- Locale detection and redirect run in the request proxy file next-intl documents for this Next.js version (check the bundled docs; the file name changed across versions).
- **UI copy** uses next-intl (`useTranslations` in client components, `getTranslations` in server components). Keys are namespaced by feature (`chat.composer.placeholder`). All three message files have the same keys; a test fails on a missing or extra key.
- **Content text** uses localized fields (`{ en, tr, fr }`) resolved by one helper in `src/lib/content/` (`localize(field, locale)`). Components never index `field.tr` themselves.
- **Formatting**: dates and numbers through `Intl` / next-intl formatters with the current locale; never string concatenation of month names.
- **Plurals and interpolation** use ICU messages (`{count, plural, one {# project} other {# projects}}`), never `count + ' projects'`.
- Links between pages use next-intl's navigation helpers so the prefix is kept.
- Text length varies by language (Turkish and French run longer): no fixed widths on text containers; buttons and chips wrap or truncate gracefully.
- Dev routes in `src/app/dev/` may stay English only.

## Theming

- Light and dark are both first-class. Tokens for both live in `src/app/globals.css` (`@theme` + theme-scoped variables), values from `theme.md`.
- The `dark:` variant follows an attribute or class on `<html>` (configured with `@custom-variant` in Tailwind v4), not only the media query, so the toggle can override the system.
- Preference: `system` (default) | `light` | `dark`, stored in `localStorage`; applied by a tiny inline script in the root layout before first paint. `suppressHydrationWarning` only on `<html>`.
- Components use semantic tokens (`bg-pane`, `text-ink`), never raw hex values or per-component dark overrides of brand colours.
- Every new component is checked in both themes before review.

## Content Layer

- `src/lib/content/schemas.ts` holds one Zod schema per content shape (see project-overview § Data Models). Localized text uses one shared schema: `{ en, tr, fr }`, all required and non-empty.
- `src/lib/content/load.ts` parses the JSON files with those schemas at build and exports typed content. Invalid content throws, so the build fails, never the page.
- Derived values (project count, sorted featured projects, date labels) are helpers in `src/lib/content/`, unit tested.
- Chat intents are validated too: every `artifact` and citation `anchor` must exist in the content, and every intent has keywords in all three languages. A test checks it.
- `chat.json` names no portfolio fact: no project, role or company in a reply, keyword or fixed anchor (a test checks it). Anything that depends on content is derived in `src/lib/content/chat-derive.ts` (citation rules, `keywordsFrom`, `when` conditions, variants), so a content edit never needs a `chat.json` edit.
- The matcher normalizes text per locale (`toLocaleLowerCase` with the locale, so Turkish `İ/ı` work; accents folded for matching only).

## State

- **One pure reducer** (`src/lib/chat/reducer.ts`) owns workspace state: messages, tabs, active tab, busy flag, sheet. **`useCopilot`** wraps it with `useReducer` and runs the timed sequence (steps → words → artifact).
- No store library and no server-data library.
- Timers live only in the hook and are cleared on unmount and when a new answer starts.
- Nothing is persisted except the language cookie (next-intl) and the theme preference (`localStorage`).

## Styling

- Tailwind CSS v4 is the primary styling solution.
- Do not create `tailwind.config.ts` or `tailwind.config.js`.
- Configure Tailwind v4 through CSS and `@theme` in `src/app/globals.css`, with tokens from `theme.md`.
- Use the kit in `src/components/ui/` where applicable (Base UI parts, D01), restyled to the theme.
- Kit parts in `src/components/ui/` hold no copy: every visible or accessible label comes in as a prop, so callers pass translated text.
- Motion is CSS only (D02): keyframes and transitions from the theme tokens; no motion library.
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
- Every control is reachable by keyboard with a visible focus state; the slash menu and the sheet handle ↑ ↓ Enter Esc; `/` outside a text field focuses the composer.
- The bottom sheet traps focus while open and returns focus to the control that opened it.
- Focusable controls transition `color` and `background-color` only (`transition-[color,background-color]`). `transition-colors` also animates `outline-color`, so the focus ring would fade in.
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
- Reply formatting (`**bold**` and `` `code` ``) is parsed into React elements, not HTML strings.

## Testing

- Unit tests cover **utilities, content schemas, the chat reducer and the matcher** — not components or pages.
- `src/lib/chat/` is **mandatory** coverage: matching order, matching in each locale plus the English fallback, Turkish case folding, slash commands, fallback, tab open/close/activate, busy state.
- i18n integrity tests: message files have identical keys; every localized content field has `en`, `tr` and `fr`.
- Colocate tests as `*.test.ts` next to the code under test. Vitest, Node environment, no network.
- Flows are Playwright tests in `e2e/` (Phase 32), run with `npm run e2e` against the production build on port 3100:
  - `desktop` is Chromium and `mobile` is WebKit at iPhone size. A test runs on desktop; tag it `@both` or `@mobile` for the phone.
  - Take `test` from `@e2e/support/fixtures`. It fails on a page error, a console error or a real call to `/api/chat`; the `model` fixture plays the endpoint. The test server has no OpenAI key, so it can't reach the model.
  - Find controls by role and label, and take every expected text from `createCopy` (messages and content). No `data-testid`.
  - `workspace.openArtifact(id)` opens a view by its address. A test that visits a missing page names it in `missingPath`.
  - `e2e/accessibility/` scans every screen with axe in both themes. A new screen or popup gets a state in `axe.spec.ts`; no serious or critical problem is allowed.
  - No retries, no `waitForTimeout`, no loop that waits. For timed moments, use `page.clock`.
  - Reduced motion is on by default; a test of motion uses `WITH_MOTION`.
  - `e2e/live/` is the one check with the real model (32c). Only `npm run e2e:live` runs it: 12 questions, each once, with its own limits in `playwright.live.config.ts`. The replies land in `test-results/live-model.md` for a person to read.
  - `e2e/site/` checks the deployed site (33a) with `npm run e2e:site`, together with the page and file tests. It starts no server, asks the model nothing and has its own limits in `playwright.site.config.ts`.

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

- No secrets in the repo or the client bundle. Anything `NEXT_PUBLIC_` is public. Server-only variables: `OPENAI_API_KEY`, `OPENAI_MODEL` (E04a) and the counter store's `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (E04b) and the optional alert address `SENTRY_DSN` (E08), in `.env.local` (git-ignored) and on Vercel; `.env.example` lists their names, with no secret values (only the model name is filled in). Only `server-only` modules in `src/lib/agent/` read them, validated with Zod.
- The endpoint logs one outcome line per question (`console.info`, E08). Logs and alerts hold only fixed texts and codes: never a key, a token, an address, the visitor's text or IP. An error we didn't write is reported by its name only (`describeError`), as its message can quote any of these. Visitors are counted by a SHA-256 hash of their IP only.
- External links open with `rel="noopener noreferrer"`.
- `dangerouslySetInnerHTML` only for JSON-LD built from content, serialized with `JSON.stringify`, and for the static pre-paint `THEME_SCRIPT`, a constant with no content or user data.
- Personal data shown (email, phone) is only what the content file explicitly contains (phone: D06).

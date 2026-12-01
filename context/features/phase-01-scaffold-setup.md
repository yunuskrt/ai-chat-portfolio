# Phase 01 — Scaffold Setup

## Status

Completed

## Goals

- **Prettier**: add `prettier`, `prettier-plugin-tailwindcss` and `eslint-config-prettier` as dev dependencies
  - `.prettierrc.json`: `semi: false`, `singleQuote: true`, `jsxSingleQuote: false`, `trailingComma: "all"`, `printWidth: 80`, plugin `prettier-plugin-tailwindcss` with `tailwindStylesheet: "./src/app/globals.css"` (needed for Tailwind v4 class sorting)
  - `.prettierignore`: `.next/`, `node_modules/`, `package-lock.json`, `public/`, `context/`, `.claude/`
  - Scripts `format` (`prettier --write .`) and `format:check` (`prettier --check .`)
  - Run `format` once so every file Prettier covers matches the config
- **ESLint** (`eslint.config.mjs`), on top of the existing Next configs:
  - `@typescript-eslint/no-empty-object-type`: `{ allowObjectTypes: "always" }`, so the template's `type Props = {}` passes
  - `@typescript-eslint/no-unused-vars`: `{ varsIgnorePattern: "^React$" }`, so the template's `import React from 'react'` passes
  - `no-restricted-imports`: reject relative imports (`./*`, `../*`) with a message pointing to `@/`, except colocated CSS modules (`./*.module.css`), which the component template imports relatively
  - `no-console`: error in `src/`
  - `eslint-config-prettier` last, so ESLint doesn't fight Prettier over formatting
  - Remove the starter comments in the config
- **TypeScript**: confirm `"strict": true` in `tsconfig.json` (already set) and `paths` `@/*` → `./src/*`. No other compiler flags change
- **Vitest**: add `vitest` as a dev dependency
  - `vitest.config.mts`: Node environment, `include: ['src/**/*.test.ts']`, `@/` resolved from `tsconfig.json` (Vite's native tsconfig paths option if the installed version has it, otherwise `vite-tsconfig-paths`)
  - Scripts `test` (`vitest run --passWithNoTests`) and `test:watch` (`vitest`)
  - Tests import from `vitest` explicitly; no globals
- **Boilerplate cleared**:
  - `src/app/page.tsx`: the starter content goes; the page renders an empty `<main />` and follows the component template (`import React`, `type Props = {}`, arrow const, default export)
  - `src/app/layout.tsx`: drop the Geist fonts and the "Create Next App" metadata; keep `<html lang="en">` and `<body>`; follow the template, with `type Props = LayoutProps<'/'>`; import the stylesheet as `@/app/globals.css`
  - `src/app/globals.css`: only `@import 'tailwindcss';` stays. The starter variables and the `prefers-color-scheme` block go
  - Delete the starter assets `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`. Keep `public/cv.pdf`, `public/profile-photo.jpeg` and `src/app/favicon.ico`
  - `README.md`: replace the create-next-app text with a short project intro and the commands from `CLAUDE.md`
  - `next.config.ts`: remove the `/* config options here */` comment only
- **`@/` checked**: no relative import remains in `src/`. A throwaway test that imports through `@/` passes under Vitest, then it is deleted (no placeholder code is committed)

## Out of Scope

- Fonts, palette, `@theme` tokens and dark mode (Phases 07–08)
- Metadata, title and favicon work (Phase 28)
- next-intl and `[locale]` routes (Phase 05). The root layout and page move under `[locale]` there
- Zod and content code (Phases 02–04)
- Playwright (Phase 32)
- The existing `cacheComponents` and `partialPrefetching` options in `next.config.ts` stay as they are

## Notes

- Scope: tooling and a clean, empty app. No visible text, so no `messages/` keys and no content fields
- Depends on: none
- Prettier style settled with the developer when this spec was written: no semicolons, single quotes, Tailwind class sorting on. This resolves the conflict between the two component examples in `context/coding-standards.md`
- Deleting the starter SVGs and the README text is part of this spec; nothing else is deleted
- Constraints: component template and `@/` imports (coding-standards § React, § Imports); no comments that narrate code; no `console.log` in `src/`; no `tailwind.config.*` file
- Before changing configs, check `node_modules/next/dist/docs/` for anything this Next.js version (16.4.6) changed about ESLint or TypeScript setup
- Verification:
  - `npm run format:check`, `npm run lint`, `npm test` and `npm run build` all pass
  - Lint fails on a relative import, a `console.log` in `src/`, and passes on `type Props = {}` and an unused `React` import (try each once, then revert)
  - `npm run dev`: `/` loads with no errors in the console, in light and dark system themes (an empty page is expected)

**Deviations recorded during implementation**

- `@types/node` raised from `^20` to `^22`: Vitest 5.1 requires `@types/node` ≥ 22 as a peer, and the local runtime is Node 22
- `@/` in Vitest uses Vite 8's native `resolve.tsconfigPaths: true`; `vite-tsconfig-paths` was not installed
- `@typescript-eslint/no-unused-vars` raised from Next's `warn` to `error` along with the `^React$` ignore, so lint enforces the "no unused imports or variables" rule
- `/.playwright-mcp/` added to `.gitignore` at completion: the Playwright MCP browser check writes logs there (developer confirmed)
- The one-off `format` run also reformatted `CLAUDE.md` (table alignment), `.mcp.json` and `src/content/portfolio.json` (short arrays inlined). These are formatting changes only; no content changed

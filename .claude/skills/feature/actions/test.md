# Test Action

1. Read current-feature.md to understand what was implemented
2. Identify logic added/modified for this feature: `src/lib/chat/` (reducer, matcher, timing), `src/lib/content/` (schemas, loader, derived helpers) and other utilities or hooks with testable logic
3. Check if tests already exist for these functions
4. For functions without tests that have testable logic, write unit tests:
   - Create unit tests using Vitest, colocated as `*.test.ts`
   - Focus on the chat engine, content layer and utilities (not components or pages)
   - Test happy path and error cases (unmatched input, empty sections, invalid content)
   - For text and matching logic, cover all three locales (EN, TR, FR), Turkish case folding and the English keyword fallback
   - When the feature adds UI copy or content text, make sure the i18n integrity tests still pass
   - Do not write tests just to write them. Use your best judgement
5. Run `npm test` to verify all tests pass
6. Report test coverage for the new feature code

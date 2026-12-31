# Phase 33a — Launch Preparation

## Status

Completed

## Goals

The site takes over `yunuskerestecioglu.com` from the old portfolio (D19). `SITE_URL` already has this address. What is left are the links that still say `.ai`, the live link, and a small automatic check of the deployed site. Nothing is deployed here (33b).

1. **CV (developer)**: a new `public/cv.pdf` in which both `yunuskerestecioglu.ai` links say `yunuskerestecioglu.com`: the contact line and the AI Chat Portfolio project. Nobody owns the `.ai` domain, so anyone could register it. Everything else in the CV stays as it is.
2. **README**: both `.ai` links (Demo and the author line) become `.com`.
3. **Live link**: the `ai-chat-portfolio` project in `src/content/portfolio.json` gets a second link to `https://yunuskerestecioglu.com`, labelled as on the other projects: "Website", "Web sitesi", "Site web".
4. **Site check** (`npm run e2e:site`): checks the deployed site, following § Site Check.
   - `playwright.site.config.ts`: runs the existing `e2e/pages/languages.spec.ts`, `e2e/pages/site-files.spec.ts` and `e2e/artifacts/files.spec.ts` against the deployed site, plus the new `e2e/site/site.spec.ts`. It starts no server
   - The address is `SITE_URL`. `SITE_CHECK_URL` replaces it, for the `.vercel.app` address before the domain moves
   - `npm run e2e` never runs `e2e/site/`
5. **Docs**: the command in `CLAUDE.md` and `README.md`, and one line in `coding-standards.md` § Testing.

## Site Check

| Part | What it checks | Test |
| ---- | -------------- | ---- |
| First visit | `/` leads a Turkish, French, English and German browser to the right language | Existing |
| Page tags | Title, canonical, `hreflang`, share image and Person data use the `.com` address, in each language | Existing |
| Files | `robots.txt`, `sitemap.xml`, icons, CV, photo and credential files load | Existing |
| Dev pages | `/dev/*` answers 404 | Existing |
| HTTPS and `www` | `http://` and `www.` both end at `https://yunuskerestecioglu.com` | New, only on the real domain |
| Search engines allowed | No `noindex` header on the three pages | New |
| Vercel scripts | Both the analytics and the Speed Insights script load | New |
| The page works | One suggestion chip gives its prewritten answer, in each language | New |
| Endpoint | An invalid request to `POST /api/chat` gets 400 | New |

**Limits**, so it stays small and can't run on:

- It asks the model nothing. The invalid request is refused before the limits, the model and the log, so it costs and counts nothing. The existing guard fails the check if a page calls the endpoint
- No retries, no waiting loops, 20 s per test and 2 minutes for the whole run
- Its visits aren't counted: the analytics scripts are replaced in the browser and only requested directly
- It is run by hand after a deployment, never on a schedule

## Out of Scope

- Accounts, keys, the domain move and the deployment itself (33b)
- Running the full suite on the deployed site: it is the same code, and the visits would add nothing
- Real model questions: 33b asks four by hand

## Notes

- Scope: first of two. The one visible change is the project's Website button.
- Depends on: 32 (tests and helpers), D19.
- Constraints:
  - Hard Constraint 11: the new link label exists in EN, TR and FR
  - The check compares the site with the content in this folder, so it must run on the same commit that is deployed
  - Vercel may send a slightly different file type for an icon than the local server. If only that differs, the test's expectation is widened, not the site changed
  - Until 33b moves the domain, the new links open the old portfolio
- Verification:
  - `npm run lint`, `npm test`, `npm run build` and `npm run e2e` pass
  - No `yunuskerestecioglu.ai` left in `README.md`, `src/` or the CV's text and links
  - The site check passes against the local production build, without the parts that exist only on Vercel (HTTPS, `www`, scripts)
  - It fails when it should: against `yunuskerestecioglu.com` while the old portfolio is still there, and against an address that doesn't answer. Both stop within its limit
  - The new Website button at 375px and 1280px, in light and dark, in all three languages
- **CV checked on 2026-12-31**: the developer's new `public/cv.pdf` changes only the two addresses. Its text and link targets say `yunuskerestecioglu.com`, and no `.ai` is left
- **Site check, tried without the deployed site**: 26 of 30 tests pass on the local production build in 4 s, and the 4 that need the live site are skipped. Against the old portfolio it fails and stops after 39 s, against a closed address after 10 s, against one that never answers after 88 s
- **Tests added in `/feature test`**: a unit test that this project's Website link is `SITE_URL`, so the two can't drift apart. The live-only checks were tried too: HTTPS and `www` pass on the real domain, which the old portfolio already redirects. With a local stand-in for Vercel the scripts check passes, and a `noindex` header, a script that is not JavaScript and an endpoint that accepts anything are each caught
- **Deviations recorded during implementation:**
  - Vercel can load its analytics scripts from a generated address instead of `/_vercel/…`. The tests now find them by package (`e2e/support/vercel.ts`), and the guard in `fixtures.ts` blocks both kinds, so a check is never counted as a visit. Tried with a build that has such addresses
  - The run also ends after 5 failed tests, so a site that is down doesn't use the whole 2 minutes
  - The check needs the project's own `.vercel.app` address: Vercel marks the longer generated ones `noindex`, and the check would rightly report that

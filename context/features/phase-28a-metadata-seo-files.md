# Phase 28a — Metadata, SEO Files and Analytics

## Status

Completed

## Goals

- `src/lib/seo/site.ts`: `SITE_URL` (`https://yunuskerestecioglu.com`) and the Open Graph locale map (`en` → `en_US`, `tr` → `tr_TR`, `fr` → `fr_FR`) as named constants
- `src/lib/seo/` pure helpers, unit tested (`*.test.ts`):
  - `buildAlternates(locale)`: canonical `/<locale>`, `languages` for `en`, `tr`, `fr` and `x-default` → `/en`
  - `buildPersonJsonLd(content, locale)`: schema.org `Person` built only from resolved content (see § JSON-LD)
- `generateMetadata` in `src/app/[locale]/layout.tsx`, from `getPortfolio(locale)`:
  - `metadataBase` from `SITE_URL`
  - title `{profile.name} — {profile.headline}`, description `profile.pitch`
  - `alternates` from `buildAlternates`
  - `openGraph`: type `profile`, `siteName` (name), title, description, `url`, `locale` plus the other two as `alternateLocale`
  - `twitter`: `summary_large_image` with the same title and description
- `src/app/sitemap.ts`: one entry per locale (`/en`, `/tr`, `/fr`), each with `alternates.languages` for all three
- `src/app/robots.ts`: allow `/`, disallow `/dev`, `sitemap` → `${SITE_URL}/sitemap.xml`
- `src/app/[locale]/opengraph-image.tsx`: 1200×630 image generated with `next/og` per locale: name, headline, role and the profile photo, in the light palette (ground `#F6F5F2`, ink, one ember accent mark). Alt text per locale from content (`{name} — {headline}`). Statically generated at build
- Person JSON-LD rendered in `src/app/[locale]/page.tsx` as `<script type="application/ld+json">` with `JSON.stringify(buildPersonJsonLd(...))`
- Vercel Web Analytics: add `@vercel/analytics` and render `<Analytics />` (from `@vercel/analytics/next`) in `src/app/[locale]/layout.tsx` only, not in `src/app/dev/`

## JSON-LD

Built from content only, for the current locale:

| Field | Source |
| --- | --- |
| `name`, `alternateName` | `profile.fullName`, `profile.name` |
| `jobTitle`, `description` | `profile.headline`, `profile.pitch` |
| `url`, `image` | `${SITE_URL}/<locale>`, absolute `profile.photo` |
| `email` | `contact.email` (already shown on the site) |
| `sameAs` | `contact.links[].url` |
| `homeLocation` | `Place` named `profile.location` |
| `knowsLanguage` | `profile.spokenLanguages[].name` |
| `knowsAbout` | `skills[].items` |
| `alumniOf` | `education[].school` |

Never `contact.phone` (D06).

## Decisions

- **D10 — Analytics:** privacy-friendly, **Vercel Web Analytics** (cookieless, no consent banner). Developer confirmed.
- **D04 — Hosting:** **Vercel**, with the developer's custom domain attached. Developer confirmed; the deployment itself stays in Phase 33.
- **OG image:** generated with `next/og` from content, not a hand-made file, so it follows content changes (Phase 31) with no new asset.
- **Site URL:** a constant in `src/lib/seo/site.ts`, not content: it is configuration, not a portfolio fact, and needs no env var (Hard Constraint 10).

## Notes

- Scope: everything that goes into `<head>`, the two SEO route files, the OG image, JSON-LD and analytics. Putting the portfolio text into the server HTML is **28b**. The no-JS reading path stays in Phase 30.
- Depends on: Phase 27 (complete). 28b builds on nothing here and can follow in either order, but runs second.
- Next.js 16: read `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/generate-metadata.md` and `03-file-conventions/01-metadata/` (`opengraph-image.md`, `sitemap.md`, `robots.md`) before coding. Per-locale OG alt text may need `generateImageMetadata`; check the doc.
- OG fonts: `ImageResponse` does not read woff2, and the TR and FR headlines need `latin-ext` glyphs (`ı`, `ü`, `é`). Use Geist TTF files, from the `geist` package or committed OFL files under `src/assets/fonts/`; record which. The photo is read from `public/` at build, not fetched.
- Proxy: `src/proxy.ts` already skips paths with a dot (`/sitemap.xml`, `/robots.txt`) and `_vercel` (analytics script and beacon). Check that `/en/opengraph-image…` is served, not redirected.
- Analytics only reports in production on Vercel; in dev it logs nothing to the network. Web Analytics is switched on in the Vercel dashboard in Phase 33.
- Constraints: every metadata text comes from `src/content/` through `src/lib/content/` (Hard Constraint 2); TR and FR metadata are real translations from content, never English fallbacks (Hard Constraint 11); `dangerouslySetInnerHTML` only for the JSON-LD from `JSON.stringify` (coding-standards § Security); no env vars.
- Messages: no new `messages/` keys; every new text is content (name, headline, pitch, location).
- Docs to update when implemented: `context/project-overview.md` § MVP Scope ("Postponed: … analytics (D10)") and Tech Stack / Architecture "Open decision D04" rows; `todo.md` § Open Decisions rows D04 and D10 move to Settled (with the developer's go-ahead, per the todo rules).
- Verification:
  - `npm test`: `buildAlternates` (all three locales and `x-default`) and `buildPersonJsonLd` (fields from content, no phone, locale-specific text)
  - `npm run build`: sitemap, robots and three OG images generate
  - `view-source:` of `/en`, `/tr`, `/fr`: localized `<title>` and description, canonical, four `hreflang` links, `og:*` and `twitter:*` tags, valid JSON-LD (paste into the Rich Results Test or validator.schema.org)
  - `/sitemap.xml`, `/robots.txt` and each locale's OG image open in the browser; Turkish and French characters render in the image
  - `npm run lint` passes; no visible UI change at 375px and 1280px in light and dark

### Deviations recorded during implementation

- **OG image rendered on first request, then cached** (`'use cache'` + `cacheLife('max')` in `renderCard`), not prerendered at build: Next's generated static params for image routes get no parent `locale`, and Cache Components rejects `ImageResponse`'s own IO outside a cache. Same result for visitors: one PNG per locale, cached for good
- **`generateImageMetadata` falls back to `en`** when called without a locale: Next calls it with empty params while collecting ids; the page head call gets the locale (checked: `/tr` alt text is Turkish)
- **Fonts and photo read at module scope** (Cache Components forbids uncached IO in the handler). The photo comes from the default-locale profile, as `photo` is not localized; its MIME type follows the extension (`.jpg`, `.jpeg`, `.png`)
- **OG fonts from the `geist` npm package** (TTF in `node_modules/geist/dist/fonts`), added as a dependency next to `@vercel/analytics`. Each font is read by a literal path so file tracing bundles only the three TTFs (it bundled all 91 Geist files, 8 MB, with a joined path; found in `/feature review`)
- **`OgCard` uses inline styles and hex colours** (`src/components/seo/OgCard.tsx`): Satori reads neither classes nor CSS variables. Values are the light tokens from theme.md, kept in one constant
- **Added `src/lib/seo/metadata.ts`** (`buildMetadata`, `buildTitle`) so the layout's `generateMetadata` is one line and the metadata is unit tested; the OG alt reuses `buildTitle`
- **Added `serializeJsonLd`**: `JSON.stringify` plus escaping `<` (Next's JSON-LD guide), so no content can close the script tag
- **Analytics in dev and local `next start`**: the component injects its script client-side; locally `/_vercel/insights/script.js` returns 404 (one console error) because only Vercel serves it. Not "nothing on the network" as the spec said; harmless and expected
- **Docs updated:** `project-overview.md` Tech Stack (Hosting, Analytics rows), Architecture (`lib/seo/`, no OG file in `public/`) and MVP Scope. `CLAUDE.md`'s Architecture table (Deploys to: Vercel, D04); `todo.md` D04 and D10 rows wait for `/feature complete`
- **Added `src/lib/seo/og.ts`** (`getImageType`, `toImageDataUrl`, in `/feature test`): the photo's MIME check moved out of the route so it is unit tested; a `.webp` or `.svg` photo (Phase 31) throws a clear error instead of a broken image

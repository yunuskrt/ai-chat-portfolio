# E06a — Credentials Cards

## Status

Completed

## Goals

Certificates and badges become visual cards in the Credentials artifact, built from their PDFs. This spec covers the content shapes, the image script and the cards. The chat, the labels and the AI follow in E06b.

- **Certificate schema** (`src/lib/content/schemas.ts`, `certificateSchema`):
  - `id` (kebab-case `slug`), `name`, `issuer`, `date` (ISO month), `purpose` (localized: why I took it and what it proves), `skills` (tech names, at least one), `image` (public path to a `.webp` under `/credentials/`), `pdf` (optional, public path to a `.pdf` under `/credentials/`), `verifyUrl` (optional, external URL)
  - `name` and `issuer` are official names and stay untranslated (one string). `purpose` is the only localized field
- **Badge schema**, new `badgeSchema`: the certificate shape plus `level` (optional, one official string such as "Associate", untranslated)
- **Portfolio** (`portfolioSchema`, `src/content/portfolio.json`):
  - gains `badges: z.array(badgeSchema)`; `portfolio.json` gets `"badges": []`
  - ids are unique across certificates and badges, and none is a section anchor (`certificates`, `badges`, `education`, `languages`), since they are the citation anchors
  - `Certificate` and `Badge` types come from `z.infer`
- **PDF to image** (`scripts/credential-image.sh`, `npm run credential-image -- <file.pdf> <id>`):
  - **Tool:** Poppler's `pdftoppm` renders page 1 to PNG, then `cwebp` writes `public/credentials/<id>.webp`, up to 1600px wide at quality 85
  - **Command:** `pdftoppm -png -r 200 -f 1 -l 1 -singlefile <file.pdf> <tmp>/page`, then `cwebp -q 85 -resize 1600 0 <tmp>/page.png -o public/credentials/<id>.webp`
  - it also copies the PDF to `public/credentials/<id>.pdf` (`--no-pdf` skips that). It prints the two paths to paste into `portfolio.json`
  - it checks that `pdftoppm` and `cwebp` exist, and says to run `brew install poppler` or `brew install webp` if one is missing
  - it rejects an id that is not kebab-case, and it never overwrites a file without `--force`
  - the images are made on the developer's Mac and committed; the build and Vercel never run the script
- **Derived helpers** (`src/lib/content/derived.ts`):
  - `ContentLists` gains `badges`; `hasCredentials` counts them, so Credentials shows while only badges exist
  - `sortCredentials`: newest `date` first, stable for equal dates. It is used for both lists
  - Summary figures: `FigureId` gains `badges`, after `certificates`, hidden at zero like every figure
- **Anchors** (`src/lib/content/anchors.ts`): `credentials` lists `certificates`, every certificate `id`, `badges`, every badge `id`, then `education` and `languages`, each only while it has content. This lets E06b and E05 cite one certificate or badge
- **Credentials artifact** (`src/components/artifacts/Credentials.tsx`):
  - the order is Certificates, Badges, Education, then Languages, each a `SectionCard` hidden while empty (anchors `certificates`, `badges`)
  - Certificates and Education no longer share a two-column row: every section takes the full width
- **Cards** (`src/components/artifacts/credentials/CredentialCard.tsx`, one component for both kinds, replacing `CertificateRow.tsx`):
  - the image on top through `next/image` (`fill`, `object-contain` on `bg-soft`, `sizes` for one or two columns)
    - certificates: a landscape frame
    - badges: a smaller square frame, centred
  - then the name (h4), `issuer · year`, and the level as a pill for a badge that has one
  - then the purpose (body text, not clamped) and the skills through `StackPills`
  - then the links: "View PDF" (only with `pdf`) and "Verify" (only with `verifyUrl`). Both are secondary buttons that open in a new tab with `rel="noopener noreferrer"` and a screen-reader suffix like today's Verify
  - each card carries `data-anchor={id}`, so a citation scrolls to it and rings it
  - the grid is one column, and two from the `@card` container width (as Projects does)
  - the image alt is "{name} certificate" or "{name} badge" (copy below)
- **Summary and Show everything** (`Summary.tsx`, `Everything.tsx`, `src/app/[locale]/page.tsx`, `src/app/dev/canvas/page.tsx`): pass `badges` through to the figures and to Credentials. Show everything keeps one Credentials group, in the order above
- **Docs:**
  - `context/project-overview.md`:
    - § Data Models: `Certificate` gets its new fields, plus a new `Badge` type
    - § F, the Credentials row: certificates and badges as image cards before education
    - § Summary figures: count badges too
  - `context/theme.md`:
    - § Show everything order: summary, about, skills, projects, experience, certificates, badges, education, contact
    - § Look: a short Credential cards line
  - `context/docs/content-update-prompts.md` B3 and B4: name the script command
- **Tests:**
  - **Schemas:** a valid certificate and badge; a missing `purpose` locale fails; `pdf` and `verifyUrl` are optional; a duplicate id across the two lists fails; a reserved anchor id fails; a badge `level` is optional
  - **`sortCredentials`:** newest first, stable for equal dates
  - **Figures:** badges counted and hidden at zero
  - **`hasCredentials`:** true with badges only
  - **Anchors:** item ids listed after their section, with nothing for an empty list
  - **Files:** every `image` and `pdf` in `portfolio.json` exists under `public/` (a content test reads the disk, no network)

## Content

Fields added to `src/content/portfolio.json`:

```ts
Certificate  { id, name, issuer, date: 'YYYY-MM', purpose: L, skills: string[],
               image: '/credentials/<id>.webp', pdf?: '/credentials/<id>.pdf',
               verifyUrl?: url }
Badge        Certificate & { level?: string }
```

UI copy added to `messages/{en,tr,fr}.json` (TR and FR are drafts to review):

| Key                                         | EN                                       | TR                                      | FR                                     |
| ------------------------------------------- | ---------------------------------------- | --------------------------------------- | -------------------------------------- |
| `artifacts.credentials.badges.title`        | Badges                                   | Rozetler                                | Badges                                 |
| `artifacts.credentials.certificates.image`  | {name} certificate                       | {name} sertifikası                      | Certificat {name}                      |
| `artifacts.credentials.badges.image`        | {name} badge                             | {name} rozeti                           | Badge {name}                           |
| `artifacts.credentials.viewPdf`             | View PDF                                 | PDF'i görüntüle                         | Voir le PDF                            |
| `artifacts.summary.figures.badges`          | {count, plural, one {badge} other {badges}} | {count, plural, other {rozet}}       | {count, plural, one {badge} other {badges}} |

`artifacts.credentials.certificates.verify` ("Verify") moves to `artifacts.credentials.verify`, shared by both kinds.

## Notes

- Scope: content shapes, the image script, the cards, the figures and the anchors. It does not cover the chat (`/badges`, the chip, the badges intent), the Credentials title states or the AI's knowledge of badges; those are E06b. Until E06b, a badge in content would show its card while the title reads "Education", so add no badge before E06b ships
- Depends on: Fix — Education-Only Credentials (`getCredentialsState`, `useArtifactTitle`)
- Decisions (asked before writing):
  - the order is certificates, then badges, then education, newest first inside each
  - a badge adds only an optional official `level`
  - cards put the image on top, in a grid
  - the script uses Poppler and cwebp
- Constraints:
  - no fact in components (Hard Constraint 2); `chat.json` names no fact (31a)
  - the external links follow the Security rule; images go through `next/image`
  - nothing below 12px; colours only from tokens; no fixed widths on text (TR and FR run longer)
  - one component per file, with parts in `credentials/`; the template; `@/` imports
  - an empty list hides its section, card, figure and anchors (theme.md § Empty content, Phase 30b)
- Out of scope: expiry dates, opening the image in a lightbox, showing the PDF inline, and E05 topic answers (E06a only gives each item an anchor E05 can cite)
- Verification:
  - `npm test`, `npm run lint`, `npm run build`
  - run the script on any local PDF, then add one temporary certificate (with `pdf` and `verifyUrl`) and one badge (with `level`, no `pdf`) to `portfolio.json`, not committed. Check the cards, links, figure, citation scroll and empty states in EN, TR and FR, light and dark, at 375px and 1280px, and in the wide artifact-only view
  - then remove the temporary entries and the generated files

**Deviations recorded during implementation:**

- The card grid goes to two columns from the section card's own `@card` width (`CARD_GRID` in `credentials/styles.ts`), not with `TWO_COLUMNS` as Projects does. Projects pairs cards only in the wide artifact view, while two credential cards already fit in the normal canvas
- Added: the image is a client part (`credentials/credential-card/CredentialImage.tsx`) that hides its panel when the file fails to load (`useImageFailed`, as `SummaryPhoto` does). The dev canvas samples have no image files, and a missing image never shows a broken picture
- Added: the schema checks that `image` is `/credentials/<file>.webp` and `pdf` is `/credentials/<file>.pdf`
- The dev canvas (`src/app/dev/canvas/page.tsx`) samples gain the new fields and a sample badge
- The image script was run on `public/cv.pdf` once Poppler was installed (`pdftoppm` 26.12.0): it wrote a sharp 1600px-wide WebP and an identical PDF copy, refused to overwrite without `--force`, honoured `--no-pdf`, and rejected a non-kebab-case id and a missing file. The test files were removed. For the earlier browser check, temporary images came from macOS `qlmanage` and `sips` with `cwebp`, also removed

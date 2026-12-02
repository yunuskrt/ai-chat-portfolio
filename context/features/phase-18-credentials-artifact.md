# Phase 18 — Credentials Artifact

## Status

Completed

## Goals

- **`src/components/artifacts/Credentials.tsx`** (server component) with its parts in `src/components/artifacts/credentials/`, as drawn in `d08-credentials-*`. It's three `SectionCard`s, in this order, and each is left out when its list is empty:
  - **Certificates** (`anchor="certificates"`): a list of `credentials/CertificateRow.tsx`, separated by hairlines
  - **Education** (`anchor="education"`): a list of `credentials/EducationRow.tsx` in content order, separated by hairlines
  - **Languages I speak** (`anchor="languages"`): `credentials/SpokenLanguages.tsx`
- **`credentials/CertificateRow.tsx`**, with `@container` breakpoints like the other cards:
  - A muted `Award` icon in a 40px `bg-soft` box (`aria-hidden`). It's not accent: accent stays for AI, agent and focus
  - The **name** as an `h4` (`text-md`, semibold), with **issuer · year** below it in muted text. The year comes from `formatYearRange(date, date, locale)`
  - A **Verify** link: a secondary button with `ArrowUpRight`, `target="_blank"` and `rel="noopener noreferrer"`. Its screen-reader-only text adds the certificate name and "opens in a new tab", so each Verify link has a distinct accessible name. It sits on the right when the card is wide and under the text when narrow
- **`credentials/EducationRow.tsx`**: the **degree** as an `h4` (`text-md`, semibold) and **school · location** in muted text. The years (`formatYearRange(start, end, locale)`) sit on the right in mono, muted, when the card is wide, and under the school when narrow
- **`credentials/SpokenLanguages.tsx`**: a `<ul>` of chips (`bg-soft`, `rounded-lg`), each with the name in `text-ink`, medium weight, and the level in muted text. They wrap
- **Shared "opens in a new tab" text**: `artifacts.projects.newTab` moves to `artifacts.links.newTab`, used by `ProjectLinks` and `CertificateRow`
- **Page wiring**: `src/app/[locale]/page.tsx` adds `credentials: <Credentials certificates={certificates} education={education} languages={profile.spokenLanguages} />` to `views`. Nothing opens the tab from the page yet (Phase 27)
- **Dev samples**: `/dev/canvas` passes the real English education and languages, plus 2 obviously fake certificates in a `SAMPLE_CERTIFICATES` constant in `src/app/dev/canvas/page.tsx` ("Sample certificate A" from "Example issuer", with `https://example.com` verify links). This lets the rows be checked before real certificates exist. They are dev only and never reach `src/content/` or the real page
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. This is a draft to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `artifacts.links.newTab` (moved) | opens in a new tab | yeni sekmede açılır | s'ouvre dans un nouvel onglet |
  | `artifacts.credentials.certificates.title` | Certificates | Sertifikalar | Certificats |
  | `artifacts.credentials.certificates.verify` | Verify | Doğrula | Vérifier |
  | `artifacts.credentials.education.title` | Education | Eğitim | Formation |
  | `artifacts.credentials.languages.title` | Languages I speak | Konuştuğum diller | Langues parlées |

## Content

Read through `getPortfolio(locale)`: `certificates` (`name`, `issuer`, `date`, `verifyUrl`), `education` (`degree`, `school`, `location`, `start`, `end`) and `profile.spokenLanguages` (`name`, `level`). Education's `url` isn't shown.

Today there are 0 certificates (real ones arrive in Phase 31), 3 education entries (Sabanci University 2019–2024, the Lyon I Erasmus+ exchange in 2022, and Sainte Pulchérie 2014–2019) and 3 languages (Turkish Native, English Advanced, French Advanced).

## States

| State | What shows |
| --- | --- |
| No certificates (today) | No Certificates card; the artifact opens on Education |
| Certificates present | One row per certificate, each with a Verify link |
| Wide card (≥ 32rem) | Verify and education years on the right |
| Narrow card (< 32rem) | Verify under the certificate text; years under the school |
| Education within one year | A single year ("2022") |
| No spoken languages | No Languages card |

## Out of Scope

- Opening the tab from the chat or header, and citation scroll with the accent ring on `#certificates`, `#education` or `#languages` (Phase 27)
- Reuse in Show everything (Phase 20)
- Real certificates (Phase 31). The design's placeholder rows and "CERT" badge aren't built (C8: content decides)
- Links to the schools' websites

## Notes

- Scope: the whole Credentials artifact in one branch. It's presentation only, with no new logic, schema or content field, and it's verified on `/dev/canvas` and by the messages test
- Depends on: Phase 15 (`SectionCard`, `--container-card`) and Phase 16a (`buttonClasses`, the link pattern in `ProjectLinks`)
- Decided at spec time:
  - **Languages card included** (developer's choice): the design draws it, the content exists, and the levels aren't shown anywhere else. The Summary's About lists only the names
  - **Dev-only sample certificates** (developer's choice): the rows can't be seen otherwise until Phase 31. They live in the dev route, never in content
  - **Empty sections hidden**, per theme.md § Empty content: the Certificates card is left out while the list is empty. The Summary already drops its certificate figure at 0
  - **Year, not month**, for certificates and education, as drawn, through the existing `formatYearRange`
  - **Content order** for education and certificates: no sort helper and no "most recent first" meta, so nothing claims an order the content doesn't keep
- Constraints:
  - Every fact from `src/content/` (HC2); every label in EN, TR and FR (HC11); external links with `rel="noopener noreferrer"`
  - Template, one component per file, parts in `artifacts/credentials/`, `@/` imports, semantic tokens only
  - Headings: canvas `h2`, section cards `h3`, row titles `h4`
  - Focusable controls use `transition-[color,background-color]` (the kit's `buttonClasses` already does)
- Verification:
  - `npm test`: the messages test covers the new and moved keys
  - `npm run lint`, `npm run build`
  - `/dev/canvas` at 1280px: open `credentials.tsx`. It shows 2 sample certificate rows, each with its Verify link; Education with 3 rows (2019–2024, 2022, 2014–2019); and Languages with 3 chips
  - `/dev/canvas` at 375px with the sheet on `credentials.tsx`: narrow rows, no horizontal scroll
  - Light and dark: icon box, chips and the Verify button read well
  - Keyboard: each Verify link is reachable with a visible ring; its accessible name includes the certificate name
  - Project links still announce "opens in a new tab" after the key move
  - Empty list: with the real certificates (`[]`), no Certificates card renders. Check this by passing the real list once on `/dev/canvas`, then switch back to the samples
  - TR and FR: the dev route is English only, so the messages test guards the keys. A quick render check shows the Turkish degree names and "Konuştuğum diller"

- **Deviations recorded during implementation**
  - The second dev sample has a long name ("Sample certificate B with a longer name that wraps") to check that a row wraps

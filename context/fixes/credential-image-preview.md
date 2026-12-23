# Fix — Credential Image Preview

## Status

Completed

## Goals

Clicking a certificate or badge image opens it large in a preview, so the page can be read without opening the PDF. E06a left this out of scope ("opening the image in a lightbox"); this fix adds it.

### 1. The image opens a preview

- **Trigger:** in `src/components/artifacts/credentials/credential-card/CredentialImage.tsx`, the image frame becomes a button (the kit's `DialogTrigger`), for certificates and badges alike
  - accessible name: `artifacts.credentials.preview.open` ("View {name} larger"); the image keeps its alt text
  - `cursor-zoom-in`, the accent focus ring, and `transition-[color,background-color]` only (coding standards § Motion & Accessibility)
  - while the image fails to load, nothing renders, as today: no frame, no trigger
- **Preview:** a dialog built from the kit parts in `src/components/ui/dialog.tsx` (`DialogRoot`, `DialogPortal`, `DialogBackdrop`) and a popup of its own, since the kit's `DialogPopup` is a 384px panel
  - the image through `next/image` (`fill`, `object-contain`, `sizes="100vw"`), in a frame that fits the viewport: up to 90vw wide and 80dvh tall, on `bg-card` with the 16px radius and `shadow-3`
  - the credential name as the dialog title and `issuer · year` as its description, under the image, so the dialog is announced with a name
  - a Close button (secondary, `artifacts.credentials.preview.close`); Esc and a click on the scrim close it too
  - focus moves into the dialog and returns to the image button on close (Base UI does both)
- **Where:** a new client part `credentials/credential-card/CredentialPreview.tsx`, used by `CredentialImage`. `CredentialImage` passes it the image, alt, name, issuer and year; `CredentialCard` passes those down

### 2. Mobile: on top of the sheet

- Below 760px the card already sits inside the artifact sheet, which is a Base UI dialog. The preview opens as a nested dialog on top of it:
  - Esc and Close shut only the preview; the sheet stays open with focus back on the image
  - the preview's scrim covers the sheet
- Check the nested focus trap by keyboard and with a touch tap

### 3. Motion

- The preview fades and scales in like the kit's dialog (`--duration-base`, the entrance easing); with reduced motion it appears at once (the existing `prefers-reduced-motion` rules in `globals.css`)

### 4. Copy

UI copy added to `messages/{en,tr,fr}.json` (TR and FR are drafts to review):

| Key                                     | EN                   | TR                          | FR                    |
| --------------------------------------- | -------------------- | --------------------------- | --------------------- |
| `artifacts.credentials.preview.open`    | View {name} larger   | {name} görselini büyüt      | Agrandir {name}       |
| `artifacts.credentials.preview.close`   | Close                | Kapat                       | Fermer                |

### 5. Docs follow

- `context/theme.md` § Look, the Credential cards line: clicking the image opens it large in a preview
- `context/theme.md` § Motion: the preview is a dialog entrance (200ms), instant with reduced motion
- `context/project-overview.md` § F, the Credentials row: the image opens a preview

### 6. Tests

- No new logic in `src/lib/`, so no unit tests; the message-file key test covers the new copy
- Browser checks (below) carry the verification

## Notes

- Spec: `context/fixes/credential-image-preview.md`
- Depends on: E06a (the cards), and the first certificates in `portfolio.json` (31b), which give real images to check against
- Settled while writing:
  - one preview for both kinds; a badge preview shows the square image large
  - the name and `issuer · year` sit under the image, as the dialog's title and description, rather than a hidden title
  - a new `preview.close` key instead of reusing `workspace.sheet.close`, so the credentials copy stays in its own namespace
- Constraints:
  - Base UI parts restyled to the tokens (D01); motion CSS only (D02)
  - nothing below 12px; colours only from tokens; light and dark equal
  - one component per file, with the part in `credentials/credential-card/`; the template; `@/` imports
  - every visible and accessible text in EN, TR and FR
- Out of scope: zoom and pan inside the preview, swiping between credentials, a download button (View PDF already opens the file), and showing the PDF inline
- Verification:
  - `npm test`, `npm run lint`, `npm run build`
  - with the two real certificates: open and close the preview by mouse, keyboard (Enter, Esc, Tab stays inside) and touch
  - desktop at 1280px in the canvas and in the wide artifact-only view; mobile at 375px inside the sheet, where Esc closes only the preview
  - light and dark, reduced motion, EN, TR and FR (the open label is read by a screen reader)
  - the dev canvas samples, whose images don't exist, still show no frame and no trigger

**Deviations recorded during implementation:**

- The preview part sits in `credential-card/credential-image/CredentialPreview.tsx`, not `credential-card/`: only `CredentialImage` uses it, so the one-component-per-file rule puts it in its parent's subfolder. The aspect ratio both share is in that folder's `styles.ts` (`ASPECT`)
- Added: the kit's `DialogBackdrop` takes an optional `forceRender`. Base UI draws no backdrop for a nested dialog, so inside the mobile sheet the preview's scrim did not cover the sheet until the preview forced it
- The preview frame keeps the card's aspect (a landscape page or a square) up to 75dvh tall, inside a popup up to 72rem wide for certificates and 32rem for badges; its image uses `sizes="90vw"` rather than `100vw`, matching that width
- Verified: EN light 1280px (open, Tab stays inside, Esc returns focus to the image), FR dark 375px inside the sheet (scrim covers the sheet; Esc and a scrim tap close only the preview), and TR light 1440px in the artifact-only view with reduced motion. The dev canvas samples were not opened, as their credentials sit behind a tab; a failed image still returns nothing before the trigger

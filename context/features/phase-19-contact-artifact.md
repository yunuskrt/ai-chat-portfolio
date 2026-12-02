# Phase 19 — Contact Artifact

## Status

Completed

## Goals

- **Helper in `src/lib/content/derived.ts`**, tested in `derived.test.ts`: `formatUrlLabel(url)` gives the readable address shown under each link. It drops the protocol, a leading `www.` and a trailing slash, and decodes percent-escapes. For example, `https://www.linkedin.com/in/yunus-kerestecio%C4%9Flu-8b6570249/` becomes `linkedin.com/in/yunus-kerestecioğlu-8b6570249`
- **`src/components/artifacts/Contact.tsx`** (server component) with its parts in `src/components/artifacts/contact/`, as drawn in `d09-contact-toast-*` and `m08-bottom-sheet-contact-toast-*`. It's one card (`data-anchor="contact"`): the contact block from theme.md § Shape, a light card with an 18px radius (`rounded-2xl`). Inside it:
  - **Head**: "Let's talk" (`text-2xl`, semibold, tight), then the profile `status` as a `StatusPill` beside the contact `location` in muted text
  - **Email row** (`data-anchor="email"`): an `AtSign` icon box, the label "Email", and the address as a `mailto:` link. Beside them is `contact/CopyEmailButton.tsx`
  - **Link rows**, one per `contact.links` entry, in content order: a `Link` icon box, the label (LinkedIn, GitHub, LeetCode) and `formatUrlLabel(url)`, with an **Open** secondary button (`ArrowUpRight`, `target="_blank"`, `rel="noopener noreferrer"`). Its screen-reader text adds the label and "opens in a new tab"
  - **CV block** (`data-anchor="cv"`, `bg-soft`): a `FileText` icon box, the file name from the CV path (`cv.pdf`, mono) with "PDF" below it, and a primary **Download CV** link with `download` and the `Download` icon
  - Rows are `rounded-lg` boxes with a `border-line` border. The button sits on the right when the card is wide and under the text when narrow. Icon boxes are muted, not accent
- **`contact/CopyEmailButton.tsx`** (client): a secondary button that copies the address with `navigator.clipboard.writeText` inside `try/catch`
  - **Success**: the button turns into a **Copied** state (`Check` icon, `text-success`, `border-success`) for the toast hold time (`--duration-toast-hold`, 2400ms), and an **Email copied** success toast shows
  - **Refused** (no clipboard, or permission denied): a muted line under the row reads "Couldn't copy. Select the address to copy it.", and the address stays visible and selectable. A chat action never fails silently
  - Its accessible name stays "Copy email" in both states. The state change is announced through the toast's live region
- **Toast provider**: `ToastProvider` from `src/components/ui/toast.tsx` wraps `{children}` in `src/app/[locale]/layout.tsx`, so any part of the workspace can show a toast. `/dev/canvas` wraps its preview the same way
- **Page wiring**: `src/app/[locale]/page.tsx` adds `contact: <Contact contact={contact} status={profile.status} cv={profile.cv} />` to `views`. `/dev/canvas` passes the real English contact. Nothing opens the tab from the page yet (Phase 27)
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three. This is a draft to review; the CV label matches the header's wording:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `artifacts.contact.title` | Let's talk | Konuşalım | Parlons-en |
  | `artifacts.contact.email.label` | Email | E-posta | E-mail |
  | `artifacts.contact.email.copy` | Copy | Kopyala | Copier |
  | `artifacts.contact.email.copyLabel` | Copy email | E-postayı kopyala | Copier l'e-mail |
  | `artifacts.contact.email.copied` | Copied | Kopyalandı | Copié |
  | `artifacts.contact.email.toast` | Email copied | E-posta kopyalandı | E-mail copié |
  | `artifacts.contact.email.failed` | Couldn't copy. Select the address to copy it. | Kopyalanamadı. Adresi seçip kopyalayabilirsin. | Copie impossible. Sélectionnez l'adresse pour la copier. |
  | `artifacts.contact.open` | Open | Aç | Ouvrir |
  | `artifacts.contact.cv.download` | Download CV | CV'yi indir | Télécharger le CV |

## Content

Read through `getPortfolio(locale)`: `contact.email`, `contact.location`, `contact.links` (`label`, `url`), `profile.status` and `profile.cv` (resolved to one path per locale; every locale gets `/cv.pdf` under D14). `contact.phone` is **not read** (D06).

Today: one email; links to LinkedIn, GitHub and LeetCode; location "Istanbul, Turkey"; status "Based in Istanbul" (the real status arrives in Phase 31).

## States

| State | What shows |
| --- | --- |
| Idle | Copy button, address as a mailto link |
| Copied | The button shows Copied with a check for 2.4s; an "Email copied" toast |
| Copy refused | The "Couldn't copy" line under the email row; the address stays selectable |
| Wide card (≥ 32rem) | Buttons on the right of each row |
| Narrow card (< 32rem) | Buttons under the row text |
| No links | No link rows |
| Reduced motion | The toast appears and leaves without sliding |

## Out of Scope

- The phone number (D06: hidden) and a contact form (D05: email and links only)
- A CV per language (D14: one English CV); the schema already allows one later
- Opening the tab from the header's Contact button, the Contact chip or `/contact`, and citation scroll (Phase 27)
- The design's "remote-friendly" and "[size]" placeholders (C8: content decides)

## Notes

- Scope: the Contact artifact, the whole of Phase 19. Writing was removed from the app (fix "Remove Writing"), so there is no writing list
- Depends on: Phase 10 (`ToastProvider`, `buttonClasses`), Phase 15 (`StatusPill` use in an artifact, `--container-card`) and Phase 18 (`artifacts.links.newTab`)
- Settled at spec time (developer's choice), **to move into todo.md § Settled at `/feature complete`**:
  - **D05 — Contact form**: email and links only. A send endpoint would break Hard Constraint 1
  - **D06 — Phone number**: hidden. The number stays in `portfolio.json` and is not read
  - **D14 — CV per language**: one English CV for all. `profile.cv` already allows `tr` and `fr` files later, with no code change
- Also decided:
  - **The address is a `mailto:` link** as well as copyable, so a refused copy still leaves one-tap email
  - **Generic icons** (`AtSign`, `Link`, `FileText`) instead of the design's "in", "gh" and "lc" text marks. Brand marks would need a per-host map, and lucide has no brand icons
  - **The CV meta reads "PDF"** without a language or size: one English file today, and a typed size would be a fact outside content
- Constraints:
  - Every fact from `src/content/` (HC2); every label in EN, TR and FR (HC11); external links with `rel="noopener noreferrer"`; personal data only as content holds it (no phone)
  - `try/catch` around the clipboard, and visible feedback on failure (coding-standards § Error Handling)
  - Only `CopyEmailButton` is a client component; `Contact` and the rows stay server-rendered
  - Template, one component per file, parts in `artifacts/contact/`, shared row classes in `contact/styles.ts`, `@/` imports, semantic tokens only; the accent is not used
  - Headings: canvas `h2`, the contact heading `h3`
  - The toast and button motion follow `--duration-*` tokens and the reduced-motion path
- Verification:
  - `npm test`: `formatUrlLabel` (protocol, `www.`, trailing slash, percent-decoding, a URL with no path); messages test with the new keys
  - `npm run lint`, `npm run build`
  - `/dev/canvas` at 1280px: open `contact.tsx`. Check the head, the email row with Copy, three link rows with readable addresses (the LinkedIn one shows "ğ"), and the CV block. Click Copy: the button shows Copied for about 2.4s and the "Email copied" toast shows
  - Copy refused: block the clipboard with Playwright (deny the permission or stub `writeText` to reject). The "Couldn't copy" line appears and nothing breaks
  - 375px with the sheet on `contact.tsx`: buttons drop under the text, the toast stays on screen, and nothing scrolls sideways
  - Light and dark: rows, the Copied state, the toast and the CV block read well
  - Keyboard: the mailto link, Copy, every Open and Download CV are reachable with a visible ring
  - Reduced motion: the toast shows without sliding
  - The real page renders without errors with `ToastProvider` in the layout. `npm run build` passes, and `/en` loads
  - TR and FR: the messages test guards the keys; a quick render check shows "Konuşalım" and "E-posta kopyalandı"

- **Deviations recorded during implementation**
  - `contact/EmailRow.tsx` is the client part, not a separate `CopyEmailButton.tsx`: the "Couldn't copy" line sits under the whole row, so the row owns the copy state
  - The Copied state colours the button's icon and label `text-success` and keeps the secondary border: overriding the kit's border colour would clash with its classes
  - The toast viewport in `ui/toast.tsx` gets `z-10`: overlays stack by DOM order, and the sheet (opened later) covered the toast
  - `TOAST_HOLD_MS` is exported from `ui/toast.tsx`, so the Copied state lasts as long as the toast
  - `formatUrlLabel` keeps a malformed percent-escape as it is instead of throwing, so one bad link in content can't break the render (found in `/feature test`)

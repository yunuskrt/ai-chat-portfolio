# Phase 11 — App Shell & Header

## Status

Completed

## Goals

- **Content: `profile.role`** (schema change, decided at spec time): a short localized role for the header subtitle
  - `src/lib/content/schemas.ts`: `role: localizedSchema` on `profileSchema`, required like the other localized fields
  - `src/content/portfolio.json`: `role` in EN, TR and FR, drafted from current content (e.g. "Software engineer" · "Yazılım mühendisi" · "Ingénieur logiciel"); Phase 31 replaces it with the AI wording
  - Tests that build a profile fixture gain the field; the resolved type follows from `z.infer`
- **App shell** in `src/app/[locale]/page.tsx` (Server Component): loads the portfolio once with `getPortfolio(locale)` and renders a `100dvh` shell that never scrolls: header → context bar → an empty workspace region that fills the rest (Phase 12 fills it). The shell is an `@container` so the 760 and 1024 breakpoints are container queries (tokens `--container-split` and `--container-header` already exist in `globals.css`)
- **`src/components/workspace/Header.tsx`**: 60px, pane, 1px bottom line. Receives plain resolved strings (name, role, location, status, photo, CV path) from the page; no content import
  - Identity: avatar, name, then "Portfolio copilot · {role}" from 760px; "{role} · {location}" below 760px (M09). The name truncates first
  - Status pill (`profile.status`, success soft, dot + text) from 760px; it truncates, and if the 760–1023 row cannot hold it, it hides below 1024 (record the value)
  - From 1024: Show everything and Contact as ghost text buttons; from 760 to 1023: one `…` icon button opening a kit `Menu` with both items
  - Language switcher and theme toggle from 760px; the CV download at every width (filled primary, "Download CV" from 760px, "CV" with the icon below 760px, 44px on coarse pointers)
  - Below 760px: one 44px settings icon button opening the settings popover
- **Avatar**: `header/Avatar.tsx` (client): `next/image` of `profile.photo`, 34px, radius 10, `object-cover`, success online dot; initials from the name if the image fails. Decorative alt is wrong here: alt is the name
- **Language switcher**: `header/LanguageSwitcher.tsx`: segmented EN · TR · FR built from `LOCALES`, each a next-intl `Link` to `/` with `locale`, so the prefix changes and the workspace restarts in that language. The current one is marked with `aria-current` and styled pressed; each link's accessible name is the language's own name (English, Türkçe, Français). Codes and names are not translated per locale but still live in `messages/`
- **Theme toggle**: reuse `src/components/workspace/ThemeToggle.tsx`; add a `showLabels` prop for the popover version (icon + "System · Light · Dark" text, full width, as in M09). Icon-only stays the desktop default
- **`…` menu**: `header/MoreMenu.tsx` (760–1023): kit `MenuRoot`/`MenuTrigger`/`MenuPopup`/`MenuItem` with Show everything and Contact; the trigger has a tooltip and an accessible name
- **Settings popover**: `header/SettingsPopover.tsx` (< 760, M09): kit `Popover` holding a "Language" label + full-width switcher, a "Theme" label + labelled theme toggle, a separator, then Show everything (`/all` hint in mono) and Contact (`/contact` hint)
- **Show everything and Contact actions**: the header takes optional `onShowEverything` and `onContact` callbacks and passes them to the buttons, the menu and the popover. Nothing passes them yet (see Out of Scope)
- **`src/components/workspace/ContextBar.tsx`**: soft background, 1px bottom line, 12–13px
  - From 760px: success dot + "Knowledge base loaded" + one pill per `skills[].area`, primary group first then file order, in one row that never wraps; overflow clips with a fade at the end (no horizontal page scroll)
  - Below 760px: success dot + the disclosure line (provisional D12 wording, below)
- **UI copy** in `messages/{en,tr,fr}.json`, same keys in all three (the messages test enforces it); drafts to review:

  | Key | EN | TR | FR |
  | --- | --- | --- | --- |
  | `workspace.header.copilot` | Portfolio copilot | Portföy asistanı | Copilote du portfolio |
  | `workspace.header.downloadCv` | Download CV | CV'yi indir | Télécharger le CV |
  | `workspace.header.cv` | CV | CV | CV |
  | `workspace.header.showEverything` | Show everything | Her şeyi göster | Afficher tout |
  | `workspace.header.contact` | Contact | İletişim | Contact |
  | `workspace.header.more` | More actions | Diğer işlemler | Plus d'actions |
  | `workspace.header.settings` | Language and theme | Dil ve tema | Langue et thème |
  | `workspace.header.photoFallback` (aria for initials) | Photo of {name} | {name} fotoğrafı | Photo de {name} |
  | `workspace.language.label` | Language | Dil | Langue |
  | `workspace.language.names.{en,tr,fr}` | English · Türkçe · Français | (same) | (same) |
  | `workspace.contextBar.loaded` | Knowledge base loaded | Bilgi tabanı yüklendi | Base de connaissances chargée |
  | `workspace.contextBar.disclosure` | Prewritten answers · no live model | Önceden yazılmış yanıtlar · canlı model yok | Réponses pré-écrites · aucun modèle en direct |

  Existing `workspace.theme.*` keys are reused. Key names may be adjusted while building; the table is the content

## States

| Width | Header | Context bar |
| --- | --- | --- |
| < 760 | avatar · name / role · location · CV (icon + "CV") · settings button | dot + disclosure line |
| 760–1023 | avatar · name / copilot · role · status pill · `…` · EN TR FR · theme · Download CV | dot + "Knowledge base loaded" + area pills |
| ≥ 1024 | as above, with Show everything and Contact as text buttons instead of `…` | as above |

## Out of Scope

- What Show everything and Contact do: the Contact and Everything artifacts arrive in Phases 19–20 and the wiring in Phase 27. Until then the buttons render and are focusable but do nothing (dev only; nothing is deployed before Phase 33)
- The split layout, scroll regions and panes (Phase 12); the desktop disclosure line under the composer (Phase 26)
- The view toggle buttons (Phase 34); leave no empty slot for them
- A CV per language (D14, Phase 19): the link uses the resolved `profile.cv`, which already falls back to the English file
- Final D12 wording (Phase 23)

## Notes

- Scope: the page shell, header and context bar in all three widths; no chat, canvas or artifact
- Depends on: Phase 04 (loader), Phase 05 (routing, `Link`), Phase 08 (theme toggle), Phase 10 (kit `Button`, `Menu`, `Popover`, `Tooltip`)
- Decided at spec time: the role comes from a new `profile.role` field; the area pills are all `skills[].area` in one clipped row; the mobile disclosure line uses the design's wording as a provisional draft and D12 stays open for Phase 23
- References: screens `d01-initial-load-*` (desktop header and context bar), `d12-turkish-initial-load-*` (Turkish lengths), `m09-turkish-initial-menu-open-light-dark.png` (mobile header and settings popover); `theme.md` § Layout (Header desktop/mobile, Context bar, Avatar)
- Constraints:
  - Every fact (name, role, location, status, areas, photo, CV path) comes from `src/content/` through the page; no literal in components (Hard Constraint 2)
  - CV in the header at every width (Hard Constraint 5); CV is the only filled button in the header
  - Every visible and accessible label in EN, TR and FR (Hard Constraint 11); labels truncate with `ButtonLabel`, full label stays the accessible name
  - Server components by default: the page and `ContextBar` stay server; `'use client'` only on `Avatar` (image error), the menu, the popover and the switchers that need hooks
  - One component per file: header parts live in `src/components/workspace/header/`, shared classes in `header/styles.ts`
  - Tokens only; focus ring on every control; `transition-[color,background-color]`; 44px targets on coarse pointers; no horizontal scroll at 360px
  - External CV link: same-origin PDF with `download`, no `target`
- Verification:
  - `npm test` (schema change, messages keys), `npm run lint`, `npm run build` pass
  - `next dev` at 375, 900 and 1280px, light and dark, EN plus TR and FR (all three, as this phase adds text), no console errors:
    - 375: header holds avatar, name, CV and settings; popover opens with language, theme (labelled), Show everything and Contact; Esc and an outside click close it and focus returns
    - 900: `…` menu holds Show everything and Contact, ↑ ↓ Enter Esc work
    - 1280: both are text buttons; status pill visible; context bar shows the area pills and clips without wrapping
    - Turkish and French labels truncate instead of overflowing; no horizontal scroll at 360px
    - Switching language changes the prefix (`/en` → `/tr`) and the page renders in that language; the cookie keeps it on `/`
    - Theme toggle works from the header and the popover, with no flash on reload
    - Broken photo path (temporarily) shows the initials
    - Keyboard: Tab reaches every control in order with a visible ring
    - Reduced motion: popups open with no transition

**Deviations recorded during implementation**

- Status pill shows from 1120px (new token `--container-status: 70rem`), not 760: measured in French it needs ~1100px; at 760 the name truncated and at 1024 the pill did. It still truncates as a fallback for a longer status (Phase 31)
- Avatar is decorative (`alt=""`, initials `aria-hidden`): the name is the text right beside it, so an alt would read it twice. The `photoFallback` key was dropped
- The avatar also checks `complete && naturalWidth === 0` on mount: an image that fails before hydration never fires `onError`
- `Header`, `LanguageSwitcher`, `MoreMenu`, `SettingsPopover` and `ContextBar` carry no `'use client'`: they only compose Base UI (already client) and use `useTranslations`/`useLocale`, which work on both sides. Only `Avatar` and `ThemeToggle` are client files
- Settings trigger is 40px on fine pointers and 44px on coarse ones, matching the CV button beside it, instead of a fixed 44px
- Mobile CV shows "CV" but its accessible name is the full "Download CV" label (contains the visible text)
- Added `getSkillAreas` (primary first) and `getInitials` to `src/lib/content/derived.ts`, unit tested
- Segmented-control classes moved to `src/components/workspace/styles.ts` and the icon stroke width to `workspace/shared.ts`, shared by `ThemeToggle` and `LanguageSwitcher`
- No `header/styles.ts`: the header parts share no class constants with each other; the segmented-control classes they do share with `ThemeToggle` live one level up in `workspace/styles.ts`
- Status and area pills are fully rounded, as drawn in the screens, not the 6px pill radius in the token list
- Language links carry `lang` and `hrefLang` so each name is announced in its own language; the current one has `aria-current="true"`
- Verification note: the dev server already running on port 3000 never recompiled `globals.css` after the token was added; the status breakpoint was verified on a production build (`next start -p 3001`). Tailwind itself emits `@status:flex` correctly
- Verified: 375, 760, 900, 1024, 1120 and 1280px; light and dark; EN, TR and FR; no horizontal scroll at 360px; `…` menu ↑ ↓ Enter Esc with focus return; settings popover opens, closes, theme and language work from it; language switch changes prefix, `<html lang>` and cookie, `/` follows the cookie; stored dark theme applied before paint; blocked photo shows initials; reduced motion makes popups instant; Tab order runs left to right with the accent ring

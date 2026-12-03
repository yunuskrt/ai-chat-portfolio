# Fix — Settings Popover

## Status

Completed

## Goals

- **No language or theme controls in the desktop header**: `Header.tsx` drops the `LanguageSwitcher` + `ThemeToggle` group and the divider before it. From 760px the header shows identity, Show everything and Contact (or `…` from 760 to 1023px), and Download CV
- **One settings popover**, `src/components/workspace/SettingsPopover.tsx`. It moves out of `header/`, as the chat pane, the canvas tab row and the header all use it:
  - Trigger: lucide `Settings` (gear) with tooltip and accessible name "Settings"
  - Two trigger looks:
    - `icon`: the kit `icon` button (34px) in the chat and canvas rows
    - `bordered`: today's 40/44px bordered trigger in the mobile header
  - Popup: a kit `PopoverPopup` in claude.ai's row style (`context/screenshots/fixes/fix-claude-settings-popup.png`), with no title. Each row has its label on the left and the control on the right, with a hairline between rows:
    1. **Appearance**: `ThemeToggle`, icon-only (System · Light · Dark, each with `aria-pressed` and an accessible name)
    2. **Language**: `LanguageSelect` (below)
  - A `shortcuts` prop adds Show everything (`/all`) and Contact (`/contact`) below a hairline, as today's mobile popover does. Only the mobile header passes it
- **Language dropdown**:
  - New kit part `src/components/ui/select.tsx`: Base UI `Select`, restyled to the tokens. It holds no copy; every label comes in as a prop
  - `src/components/workspace/settings-popover/LanguageSelect.tsx`:
    - The trigger shows the current language's name and a chevron ("English ⌄")
    - The list shows English, Türkçe and Français, each with `lang` set and the current one marked
    - Picking one calls next-intl's `useRouter().replace('/', { locale })`, the same navigation the current `Link` makes
    - The row label "Language" names it (`aria-labelledby`)
  - The Select popup opens inside the popover; picking an option must not close the popover before the navigation
- **Where the gear sits**:
  - Desktop, chat visible: at the right of the chat top row (`ChatPane.tsx`), opposite Hide chat (`justify-between`)
  - Desktop, chat hidden (artifact-only view): at the right end of the canvas tab row. `CanvasTabs.tsx` gets a `trailing` slot beside `leading`, and `Canvas.tsx` fills both while `isChatHidden`, including the empty-canvas row
  - Below 760px: in the header, where today's settings button is, with the `bordered` look and `shortcuts`
- **Behaviour unchanged**: the theme preference (`useThemePreference`, stored, applied before paint, System follows the device) and the language switch work exactly as today. The language switch keeps the cookie, the URL prefix and the workspace restart
- **Dead code goes**:
  - `src/components/workspace/header/LanguageSwitcher.tsx` and `header/SettingsPopover.tsx`
  - `ThemeToggle`'s `showLabels` prop
  - `SEGMENTED_GROUP_FULL` and `SEGMENTED_ITEM_FULL` in `styles.ts`, if nothing else uses them
- **Copy** in `messages/{en,tr,fr}.json`:
  - `workspace.header.settings` ("Language and theme") leaves. `workspace.settings` takes its place: `"Settings"` · `"Ayarlar"` · `"Paramètres"`
  - `workspace.theme.label` becomes the row label: `"Appearance"` · `"Görünüm"` · `"Apparence"` (was Theme · Tema · Thème)
  - `workspace.language.label` ("Language") and `language.names.*` stay and are reused
- **Docs follow**:
  - `context/project-overview.md`:
    - The User Flow line moves the language and theme controls to the settings popover
    - § E mobile header, § G (language and theme in one settings popover: chat top row, canvas tab row while the chat is hidden, header on mobile)
    - § I switcher: a dropdown in settings
    - § J: a settings control, not a header control
    - MVP scope line
  - `context/theme.md`:
    - The desktop header bullet drops the language switcher and theme toggle
    - The mobile header bullet: the gear
    - The Layout **Chat** bullet: the gear at the right of the top row
    - The **current language** rule becomes "shown by its name in the settings popup and announced by it"
    - § States › Theme toggle and Language switch: the controls sit in the settings popover
  - `context/screenshots/notes.md`: the line 30 bullet and the C13 row record the move to one settings popover

## Notes

- Why: the developer wants a simpler header. The language and theme controls move into one settings popup in the style of claude.ai's settings, with the same behaviour
- Decisions (asked before writing):
  - The gear sits at the right of the chat top row, moves to the canvas tab row while the chat is hidden, and stays in the header on mobile
  - A popover with rows, not a centred dialog
  - Language is a dropdown with full names, not segmented codes
  - The icon is a gear
- Out of scope: Show everything and Contact on desktop (header buttons, and the `…` menu from 760 to 1023px), the Hide chat button, theme and locale logic, and `ThemeToggle` on the dev pages (stays icon-only, as today)
- Completed specs (Phases 08, 11 and others) keep their header-control descriptions. This fix records the move
- Drafted translations: "Ayarlar", "Paramètres", "Görünüm" and "Apparence" are drafts for the developer to review
- Constraints:
  - Kit parts hold no copy
  - Focusable controls use `transition-[color,background-color]`
  - The focus ring, and 34–40px desktop and 44px touch targets
  - Semantic tokens only
  - One component per file: `LanguageSelect` lives in `settings-popover/`, the subfolder named after its parent
  - Hard Constraint 5: Contact stays one tap away on mobile, through the popover shortcuts, the Contact chip and `/contact`
  - Hard Constraint 13: the stored theme is still applied before first paint
  - No horizontal scroll at 360px
- Verification:
  - `npm test` (message key parity), `npm run lint`, `npm run build`
  - At 1280px, in light and dark:
    - The header has no language or theme controls
    - The gear sits at the right of the chat top row and opens the popover with Appearance and Language rows
    - Theme changes apply at once
    - Picking Türkçe goes to `/tr` and restarts the workspace
    - With the chat hidden, the gear sits at the right of the canvas tab row, including on an empty canvas
    - Esc and an outside click close the popover, and focus returns to the gear
  - At 375px: the header gear opens the same rows plus Show everything and Contact
  - Keyboard: the Select opens with Enter or Space and moves with ↑ ↓; Esc closes the Select first, then the popover
  - EN, TR and FR: labels and language names, and longer TR and FR labels don't overflow the rows
- **Deviations recorded during implementation**:
  - The language switch uses `router.push`, not `replace`: the old `Link`s pushed a history entry, so Back still returns to the previous language
  - The popover's open state is controlled, and `LanguageSelect` takes an `onSwitch` that closes it before navigating. The previous page stays mounted in the background after a locale change, and its open popover was left in the DOM (invisible, still `data-open`)
  - Prop names follow the boolean and union rules: `variant: 'icon' | 'bordered'` and `hasShortcuts`
  - The header's last `DIVIDER` (between Contact and the language group) went with the group, so the constant is gone
  - Theme lost on a language switch (found in testing): a locale switch remounts `<html>` and drops `data-theme`. Before, the always-mounted header `ThemeToggle` reapplied it; now that it lives in the popover, nothing did until the popover opened. The same gap already existed on mobile. A new `useAppliedTheme` hook in `src/hooks/use-theme-preference.ts` reapplies the stored theme, and `ThemeScript` (always mounted in the layout) calls it

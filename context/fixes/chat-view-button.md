# Fix — Chat View Button

## Status

Completed

## Goals

- **No view toggle in the header**: `src/components/workspace/header/ViewToggle.tsx` is deleted. `Header.tsx` drops `<ViewToggle />` and the divider right after it
- **One chat view button**, `src/components/workspace/ChatViewButton.tsx` (top-level, since two panes use it):
  - Icon: lucide `PanelLeft`, the closest match to the claude.ai icon in `context/screenshots/fixes/fix-view-switch-icon.png`
  - It is an icon button with a desktop target of 34–40px, following theme.md § Accessibility
  - It has two modes:
    - `hide`: label "Hide chat"; calls `toggleView('chat')`
    - `show`: label "Show chat"; calls `toggleView('chat')`, which returns to both views
  - The tooltip reads `<label> · ⌘\` (`Ctrl+\` off Apple, through `useIsApple`). The label is also the accessible name. It has no `aria-pressed`: it is an action, not a toggle
- **Chat top row**: `ChatPane.tsx` gets a 44px row at its top, the same height as the canvas tab row (`h-11`), so both panes share one top edge. It has a 1px line at the bottom and the `hide` button at its left. It shows at the split breakpoint and up only (`hidden @split:flex`). Below 760px nothing changes. The row is a part only ChatPane uses, so it goes to `src/components/workspace/chat-pane/` if it is split out
- **Reopen from the canvas**: while the chat is hidden (artifact-only view), the `show` button sits at the left end of the canvas tab row, before the tabs. `CanvasTabs.tsx` takes it through `Canvas.tsx` as a leading slot or flag, and `Workspace.tsx` passes it only when `view === 'artifact'`. The other ways back stay: sending from the floating composer, `/`, dragging the divider and `⌘\`
- **Chat icon from the chat-only view**: in the chat-only view (canvas hidden by a drag or `⌘⇧\`), the `hide` button and `⌘\` switch straight to artifact only. `toggleView` in `src/lib/layout/view.ts` becomes:

  | View now   | Chat (button, `⌘\`) | Canvas (`⌘⇧\`, no button) |
  | ---------- | ------------------- | ------------------------- |
  | `both`     | `artifact`          | `chat`                    |
  | `artifact` | `both`              | `artifact` (no change)    |
  | `chat`     | `artifact`          | `both`                    |

  `isLastOn` is deleted if nothing uses it after this, along with its tests. `viewMotion` is unchanged: `chat → artifact` stays an instant swap, while `both ↔ artifact` keeps the 240ms ease
- **Focus handoff**: `viewToggleSelector` and `data-view-toggle` in `src/components/workspace/shared.ts` become a selector for the chat view button's mode (e.g. `data-chat-view="hide" | "show"`). The `show` button unmounts when the chat comes back, so focus must not drop to `<body>`:
  - Hiding the chat by click, or by `⌘\` with focus inside the chat, moves focus to the `show` button in the tab row
  - Showing the chat with the `show` button moves focus to the `hide` button in the chat top row
  - `⌘⇧\` hiding the canvas with focus inside it moves focus to the composer input, as the canvas has no button now
- **Copy**: `workspace.view` in `messages/{en,tr,fr}.json` drops `label`, `chat`, `artifact` and `lastOn`, and gains:

  | Key        | EN        | TR             | FR               |
  | ---------- | --------- | -------------- | ---------------- |
  | `hideChat` | Hide chat | Sohbeti gizle  | Masquer le chat  |
  | `showChat` | Show chat | Sohbeti göster | Afficher le chat |

- **Tests**: `src/lib/layout/view.test.ts` follows the new `toggleView` table (`toggleView('chat', 'chat')` is `'artifact'`). Its `isLastOn` tests go if the function goes
- **Docs follow**:
  - `context/project-overview.md`: the § G View toggle bullet becomes a "Hide chat" button in the chat pane. § K describes one chat button (chat top row, and the canvas tab row while the chat is hidden), `⌘\` for it and `⌘⇧\` with no button, and the chat-only → artifact-only swap
  - `context/theme.md`: the desktop header bullet drops "the view toggle (Phase 34)". The Layout **Chat** bullet adds the 44px top row with the button. § States › View toggle is rewritten to match the goals above
  - `context/screenshots/notes.md`: the C4 row records that the header buttons became one chat button

## Notes

- Why: the developer wants one claude.ai-style panel button instead of two header buttons. A click hides the chat and leaves only the artifacts. The header is not an option for it
- Decisions (asked before writing):
  - The icon sits at the left of a 44px chat top row aligned with the canvas tab row
  - While the chat is hidden, the same icon in the canvas tab row brings it back
  - The chat-only view stays, reachable only by drag and `⌘⇧\`, and its inline preview (Phase 34c) is unchanged
  - From chat only, the chat icon switches to artifact only
- Out of scope: the resizable split and its limits (Phase 35), the chat-only inline preview, the floating composer, the remembered view and `VIEW_SCRIPT`, and mobile (no button below 760px, as today)
- Completed specs (Phases 34a–34c) keep their two-button description. They record what was built then, and this fix records the change
- Drafted translations: the TR and FR strings above are drafts for the developer to review
- Constraints:
  - Kit parts hold no copy: labels come from `workspace.view`
  - Focusable controls use `transition-[color,background-color]`
  - The focus ring and 34–40px desktop targets follow theme.md
  - Semantic tokens only, no raw colours
  - One component per file, with parts in a subfolder named after the parent
  - No dead code: `ViewToggle`, unused `SEGMENTED_*` constants (only if nothing else uses them), `isLastOn` and old copy
- Verification:
  - `npm test` (view logic, message key parity), `npm run lint`, `npm run build`
  - At 1280px, in light and dark:
    - The header has no view buttons
    - The chat top row lines up with the canvas tab row
    - The button hides the chat with the 240ms ease, and the `show` button in the tab row brings it back
    - From the chat-only view (drag the divider), the button swaps to artifact only
    - `⌘\` and `⌘⇧\` behave as in the table, and focus lands as described
    - With reduced motion the swaps are instant
  - At 375px: no top row and no button. The chat and the sheet are unchanged
  - EN and TR (and FR): tooltip and accessible name show the localized label
- **Deviations recorded during implementation**:
  - Empty canvas: it had no tab row, so while the chat is hidden it now shows a tab row holding only Show chat. The `tablist` renders only when there are tabs, and Show chat sits outside it so the tablist holds only tabs
  - `view` left the `WorkspaceActions` context (`src/hooks/use-workspace-actions.ts`): `ViewToggle` was its only reader, and the button gets its mode as a prop
  - The chat top row uses `min-h-11`, not `h-11`, so the 44px coarse-pointer button fits without clipping
  - Clicks and shortcuts share one handler in `Workspace.tsx`. It commits the view with `flushSync` before moving focus, because Show chat mounts only with the artifact view
  - Docs: also fixed the missing blank line before § H in `project-overview.md`, left by Fix — Header Texts and Badges

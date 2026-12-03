import type { SplitPane, SplitState } from '@/lib/layout/split'

export const WORKSPACE_VIEWS = ['both', 'chat', 'artifact'] as const
export type WorkspaceView = (typeof WORKSPACE_VIEWS)[number]
export const DEFAULT_VIEW: WorkspaceView = 'both'

// The transient state of a toggle while the panes ease to the new view
export type ViewMotion =
  'hide-chat' | 'hide-canvas' | 'show-chat' | 'show-canvas'

export const VIEW_STORAGE_KEY = 'view'
export const VIEW_ATTRIBUTE = 'data-view'
export const VIEW_SHORTCUT_CODE = 'Backslash'

const SINGLE_VIEWS: WorkspaceView[] = ['chat', 'artifact']

export const viewOf = ({ collapsed }: SplitState): WorkspaceView => {
  switch (collapsed) {
    case null:
      return 'both'
    case 'canvas':
      return 'chat'
    case 'chat':
      return 'artifact'
  }
}

export const collapsedOf = (view: WorkspaceView): SplitPane | null => {
  switch (view) {
    case 'both':
      return null
    case 'chat':
      return 'canvas'
    case 'artifact':
      return 'chat'
  }
}

export const isPaneOn = (view: WorkspaceView, pane: SplitPane) =>
  collapsedOf(view) !== pane

export const isLastOn = (view: WorkspaceView, pane: SplitPane) =>
  isPaneOn(view, pane) && view !== 'both'

// At least one pane stays on: the last one left can't be turned off
export const toggleView = (
  view: WorkspaceView,
  pane: SplitPane,
): WorkspaceView => {
  if (isLastOn(view, pane)) return view
  if (!isPaneOn(view, pane)) return 'both'
  return pane === 'chat' ? 'artifact' : 'chat'
}

export const viewMotion = (
  from: WorkspaceView,
  to: WorkspaceView,
): ViewMotion | null => {
  if (from === 'both' && to === 'chat') return 'hide-canvas'
  if (from === 'both' && to === 'artifact') return 'hide-chat'
  if (from === 'chat' && to === 'both') return 'show-canvas'
  if (from === 'artifact' && to === 'both') return 'show-chat'
  return null
}

const isWorkspaceView = (value: unknown): value is WorkspaceView =>
  WORKSPACE_VIEWS.some((view) => view === value)

export const parseView = (value: string | null | undefined): WorkspaceView =>
  isWorkspaceView(value) ? value : DEFAULT_VIEW

type ShortcutKeys = {
  code: string
  metaKey: boolean
  ctrlKey: boolean
  altKey: boolean
  shiftKey: boolean
}

// ⌘\ toggles the chat and ⌘⇧\ the artifacts; Ctrl off Apple platforms
export const viewShortcut = (
  keys: ShortcutKeys,
  isApple: boolean,
): SplitPane | null => {
  if (keys.code !== VIEW_SHORTCUT_CODE || keys.altKey) return null
  const isModifier = isApple
    ? keys.metaKey && !keys.ctrlKey
    : keys.ctrlKey && !keys.metaKey
  if (!isModifier) return null
  return keys.shiftKey ? 'canvas' : 'chat'
}

export const VIEW_SCRIPT = `(function(){try{var v=localStorage.getItem(${JSON.stringify(VIEW_STORAGE_KEY)});if(${JSON.stringify(SINGLE_VIEWS)}.indexOf(v)>-1)document.documentElement.setAttribute(${JSON.stringify(VIEW_ATTRIBUTE)},v)}catch(e){}})()`

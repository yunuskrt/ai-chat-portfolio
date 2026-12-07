import type { ArtifactId } from '@/lib/content/schemas'

export const GENERATING_TAB = 'generating'

export type ActiveTab = ArtifactId | typeof GENERATING_TAB

export type CanvasState = {
  tabs: ArtifactId[]
  active: ActiveTab | null
  generating: ArtifactId | null
  seen: ArtifactId[]
  sheet: ArtifactId | null
}

// Nothing opens on load: artifacts open only when the visitor asks
export const INITIAL_CANVAS: CanvasState = {
  tabs: [],
  active: null,
  generating: null,
  seen: [],
  sheet: null,
}

const withItem = (list: ArtifactId[], id: ArtifactId) =>
  list.includes(id) ? list : [...list, id]

const lastTab = (
  tabs: ArtifactId[],
  generating: ArtifactId | null,
): ActiveTab | null =>
  generating !== null ? GENERATING_TAB : (tabs.at(-1) ?? null)

export const openTab = (state: CanvasState, id: ArtifactId): CanvasState => ({
  ...state,
  tabs: withItem(state.tabs, id),
  active: id,
  seen: withItem(state.seen, id),
})

export const activateTab = (
  state: CanvasState,
  tab: ActiveTab,
): CanvasState => {
  const isOpen =
    tab === GENERATING_TAB
      ? state.generating !== null
      : state.tabs.includes(tab)
  return isOpen ? { ...state, active: tab } : state
}

export const closeTab = (state: CanvasState, id: ArtifactId): CanvasState => {
  if (!state.tabs.includes(id)) return state
  const tabs = state.tabs.filter((tab) => tab !== id)
  const active =
    state.active === id ? lastTab(tabs, state.generating) : state.active
  return { ...state, tabs, active }
}

export const startGenerating = (
  state: CanvasState,
  id: ArtifactId,
): CanvasState => ({ ...state, generating: id, active: GENERATING_TAB })

export const finishGenerating = (state: CanvasState): CanvasState => {
  const { generating } = state
  if (generating === null) return state
  return {
    ...state,
    generating: null,
    tabs: withItem(state.tabs, generating),
    active: state.active === GENERATING_TAB ? generating : state.active,
    seen: withItem(state.seen, generating),
  }
}

// Drops the generating tab without opening its artifact
export const cancelGenerating = (state: CanvasState): CanvasState => {
  if (state.generating === null) return state
  return {
    ...state,
    generating: null,
    active:
      state.active === GENERATING_TAB
        ? lastTab(state.tabs, null)
        : state.active,
  }
}

export const openSheet = (state: CanvasState, id: ArtifactId): CanvasState => ({
  ...openTab(state, id),
  sheet: id,
})

export const closeSheet = (state: CanvasState): CanvasState =>
  state.sheet === null ? state : { ...state, sheet: null }

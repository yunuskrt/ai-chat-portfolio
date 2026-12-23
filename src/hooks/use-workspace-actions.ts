'use client'

import { createContext, useContext } from 'react'
import type { AskableIntent, AskRequest } from '@/lib/chat/ask'
import type { AskNextId } from '@/lib/chat/suggestions'
import type { ArtifactId } from '@/lib/content/schemas'
import type { SplitPane } from '@/lib/layout/split'

export type WorkspaceActions = {
  open: (artifact: ArtifactId) => void
  ask: (request: AskRequest) => void
  isBusy: boolean
  askNext: (AskableIntent & { slot: AskNextId; chipLabel?: string })[]
  toggleView: (pane: SplitPane) => void
}

export const WorkspaceActionsContext = createContext<WorkspaceActions | null>(
  null,
)

export const useWorkspaceActions = () => useContext(WorkspaceActionsContext)

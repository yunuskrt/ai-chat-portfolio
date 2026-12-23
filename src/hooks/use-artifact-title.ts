'use client'

import { createContext, useCallback, useContext } from 'react'
import { useTranslations } from 'next-intl'
import {
  credentialsLabelKey,
  type CredentialsState,
} from '@/lib/content/derived'
import type { ArtifactId } from '@/lib/content/schemas'

// Dev previews render without a workspace and keep the full title
export const CredentialsStateContext =
  createContext<CredentialsState>('certificates')

// The translated title of an artifact, as its content decides
export const useArtifactTitle = () => {
  const t = useTranslations('workspace.artifacts')
  const state = useContext(CredentialsStateContext)

  return useCallback(
    (artifact: ArtifactId) => t(credentialsLabelKey(artifact, state)),
    [t, state],
  )
}

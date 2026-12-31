'use client'

import { useCallback, useContext } from 'react'
import { useTranslations } from 'next-intl'
import { CredentialsStateContext } from '@/hooks/use-artifact-title'
import { credentialsLabelKey } from '@/lib/content/derived'
import type { ArtifactId } from '@/lib/content/schemas'

// The short name of a view ("Projects"), as the Everything nav shows it
export const useViewName = () => {
  const t = useTranslations('artifacts.everything.nav')
  const state = useContext(CredentialsStateContext)

  return useCallback(
    (artifact: Exclude<ArtifactId, 'everything'>) =>
      t(credentialsLabelKey(artifact, state)),
    [t, state],
  )
}

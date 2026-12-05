'use client'

import { useCallback } from 'react'
import { useLocale } from 'next-intl'
import { requestPageFocus } from '@/hooks/use-page-focus'
import type { Locale } from '@/i18n/locales'
import { useRouter } from '@/i18n/navigation'

// Restarts the workspace in another language, like the settings dropdown
export const useSwitchLocale = () => {
  const locale = useLocale()
  const router = useRouter()

  return useCallback(
    (next: Locale) => {
      if (next === locale) return
      requestPageFocus()
      // A push, like the old language links
      router.push('/', { locale: next })
    },
    [locale, router],
  )
}

'use client'

import React, { useEffect, useRef, useState } from 'react'
import { AtSign, Check, Copy } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  ICON,
  ICON_BOX,
  ROW,
  ROW_BUTTON,
  ROW_TEXT,
} from '@/components/artifacts/contact/styles'
import { Button, ButtonLabel } from '@/components/ui/button'
import { TOAST_HOLD_MS, useToastManager } from '@/components/ui/toast'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'

type Props = {
  email: string
}

type CopyState = 'idle' | 'copied' | 'failed'

const EmailRow = ({ email }: Props) => {
  const t = useTranslations('artifacts.contact.email')
  const toastManager = useToastManager()
  const [state, setState] = useState<CopyState>('idle')
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(resetTimer.current), [])

  const copy = async () => {
    clearTimeout(resetTimer.current)
    try {
      await navigator.clipboard.writeText(email)
      setState('copied')
      toastManager.add({ title: t('toast'), type: 'success' })
      resetTimer.current = setTimeout(() => setState('idle'), TOAST_HOLD_MS)
    } catch {
      setState('failed')
    }
  }

  const isCopied = state === 'copied'
  const StateIcon = isCopied ? Check : Copy

  return (
    <div className="flex flex-col gap-1.5">
      <div data-anchor="email" className={ROW}>
        <div className={ROW_TEXT}>
          <span aria-hidden className={`${ICON_BOX} bg-soft`}>
            <AtSign className={ICON} strokeWidth={ICON_STROKE_WIDTH} />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-sm text-muted">{t('label')}</span>
            <a
              href={`mailto:${email}`}
              className="text-md font-medium break-all text-ink hover:underline"
            >
              {email}
            </a>
          </div>
        </div>
        <Button
          variant="secondary"
          onClick={copy}
          aria-label={t('copyLabel')}
          className={`${ROW_BUTTON} no-js:hidden!`}
        >
          <StateIcon
            aria-hidden
            className={isCopied ? 'size-4 text-success-text' : 'size-4'}
            strokeWidth={ICON_STROKE_WIDTH}
          />
          <ButtonLabel>
            <span className={isCopied ? 'text-success-text' : undefined}>
              {isCopied ? t('copied') : t('copy')}
            </span>
          </ButtonLabel>
        </Button>
      </div>
      {state === 'failed' && (
        <p role="status" className="px-1 text-sm text-muted">
          {t('failed')}
        </p>
      )}
    </div>
  )
}

export default EmailRow

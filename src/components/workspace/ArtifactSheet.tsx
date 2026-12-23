'use client'

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { ButtonLabel, buttonClasses } from '@/components/ui/button'
import {
  DialogBackdrop,
  DialogPortal,
  DialogRoot,
} from '@/components/ui/dialog'
import SheetChips from '@/components/workspace/artifact-sheet/SheetChips'
import type { CanvasViews } from '@/components/workspace/Canvas'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { SCROLL_REGION } from '@/components/workspace/styles'
import { useAnchorJump, type AnchorJump } from '@/hooks/use-anchor-jump'
import { useArtifactTitle } from '@/hooks/use-artifact-title'
import { useIsSplit } from '@/hooks/use-is-split'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  sheet: ArtifactId | null
  tabs: ArtifactId[]
  views: CanvasViews
  onSwitch: (id: ArtifactId) => void
  onClose: () => void
  jump?: AnchorJump | null
  fallbackFocus?: RefObject<HTMLElement | null>
}

const MIN_TABS_FOR_CHIPS = 2

const ArtifactSheet = ({
  sheet,
  tabs,
  views,
  onSwitch,
  onClose,
  jump = null,
  fallbackFocus,
}: Props) => {
  const t = useTranslations('workspace')
  const title = useArtifactTitle()
  const bodyRef = useRef<HTMLDivElement>(null)
  const [body, setBody] = useState<HTMLDivElement | null>(null)
  const opener = useRef<Element | null>(null)
  const [shown, setShown] = useState(sheet)
  const isSplit = useIsSplit()
  const isOpen = sheet !== null && !isSplit

  // Keep the last artifact on screen while the sheet slides out
  if (sheet !== null && sheet !== shown) setShown(sheet)

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 })
  }, [shown])

  useAnchorJump(body, isOpen ? shown : null, jump)

  // Layout effects run before the dialog moves focus inside
  useLayoutEffect(() => {
    if (isOpen) opener.current = document.activeElement
  }, [isOpen])

  // A sheet opened from the URL hash has no opener to return to
  const finalFocus = () => {
    const target = opener.current
    const hasOpener =
      target instanceof HTMLElement &&
      target !== document.body &&
      target.isConnected
    return hasOpener ? target : (fallbackFocus?.current ?? true)
  }

  const attachBody = useCallback((node: HTMLDivElement | null) => {
    bodyRef.current = node
    setBody(node)
  }, [])

  useEffect(() => {
    if (isSplit && sheet !== null) onClose()
  }, [isSplit, sheet, onClose])

  return (
    <DialogRoot
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogPortal>
        <DialogBackdrop />
        <BaseDialog.Popup
          finalFocus={finalFocus}
          className="fixed inset-x-0 bottom-0 flex h-(--sheet-height) flex-col rounded-t-sheet bg-pane text-ink shadow-3 outline-hidden transition-transform duration-(--duration-sheet) ease-out data-ending-style:translate-y-full data-starting-style:translate-y-full"
        >
          {shown && (
            <>
              <span
                aria-hidden
                className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-line-strong"
              />
              <div className="flex shrink-0 items-start gap-3 px-5 pt-3 pb-4">
                <div className="min-w-0 flex-1">
                  <BaseDialog.Title className="truncate text-xl font-semibold tracking-tight">
                    {title(shown)}
                  </BaseDialog.Title>
                  <BaseDialog.Description className="mt-0.5 font-mono text-sm text-muted">
                    {ARTIFACT_FILES[shown]}
                  </BaseDialog.Description>
                </div>
                <BaseDialog.Close className={buttonClasses('secondary')}>
                  <X aria-hidden size={16} strokeWidth={ICON_STROKE_WIDTH} />
                  <ButtonLabel>{t('sheet.close')}</ButtonLabel>
                </BaseDialog.Close>
              </div>
              {tabs.length >= MIN_TABS_FOR_CHIPS && (
                <SheetChips
                  tabs={tabs}
                  current={shown}
                  label={t('canvas.tabs')}
                  onSelect={onSwitch}
                />
              )}
              <div
                ref={attachBody}
                tabIndex={0}
                className={`border-t border-line bg-ground ${SCROLL_REGION}`}
              >
                <div className="flex flex-col gap-4 px-5 py-5">
                  {views[shown]}
                </div>
              </div>
            </>
          )}
        </BaseDialog.Popup>
      </DialogPortal>
    </DialogRoot>
  )
}

export default React.memo(ArtifactSheet)

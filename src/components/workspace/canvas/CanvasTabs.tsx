import React, { type KeyboardEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { ARTIFACT_FILES } from '@/lib/chat/artifacts'
import { GENERATING_TAB, type ActiveTab } from '@/lib/chat/tabs'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  tabs: ArtifactId[]
  active: ActiveTab | null
  generating: ArtifactId | null
  panelId: string
  tabId: (tab: ActiveTab) => string
  onActivate: (tab: ActiveTab) => void
  onClose: (id: ArtifactId) => void
  leading?: ReactNode
  trailing?: ReactNode
}

const TAB =
  'flex h-9 shrink-0 items-center rounded-t-md border-x border-t transition-[color,background-color] duration-(--duration-fast) pointer-coarse:h-11'
const TAB_ON = 'border-line bg-pane text-ink'
const TAB_OFF = 'border-transparent text-muted hover:text-ink'
const TAB_BUTTON =
  'flex h-full items-center gap-2 rounded-t-md px-3 font-mono text-sm whitespace-nowrap'

const CanvasTabs = ({
  tabs,
  active,
  generating,
  panelId,
  tabId,
  onActivate,
  onClose,
  leading,
  trailing,
}: Props) => {
  const t = useTranslations('workspace.canvas')
  const order: ActiveTab[] = generating ? [...tabs, GENERATING_TAB] : tabs

  const moveTo = (tab: ActiveTab | undefined) => {
    if (!tab) return
    onActivate(tab)
    document.getElementById(tabId(tab))?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent, tab: ActiveTab) => {
    const index = order.indexOf(tab)
    const last = order.length - 1
    switch (event.key) {
      case 'ArrowRight':
        moveTo(order[index === last ? 0 : index + 1])
        break
      case 'ArrowLeft':
        moveTo(order[index === 0 ? last : index - 1])
        break
      case 'Home':
        moveTo(order[0])
        break
      case 'End':
        moveTo(order[last])
        break
      case 'Delete':
      case 'Backspace':
        if (tab !== GENERATING_TAB) onClose(tab)
        break
      default:
        return
    }
    event.preventDefault()
  }

  return (
    <div className="flex h-11 shrink-0 bg-soft shadow-[inset_0_-1px_0_var(--yk-line)] pointer-coarse:h-auto">
      {leading && (
        <div className="flex shrink-0 items-center pl-3">{leading}</div>
      )}
      {order.length > 0 && (
        <>
          {/* A tablist may hold tabs only, so it owns them from outside */}
          <div
            role="tablist"
            aria-label={t('tabs')}
            aria-owns={order.map(tabId).join(' ')}
            className="sr-only"
          />
          <div
            data-tab-strip
            className="flex min-w-0 flex-1 [scrollbar-width:none] items-end gap-1 overflow-x-auto px-3 pointer-coarse:pt-1"
          >
            {order.map((tab) => {
              const isSelected = tab === active
              const isGenerating = tab === GENERATING_TAB
              return (
                <div
                  key={tab}
                  className={`${TAB} ${isSelected ? TAB_ON : TAB_OFF}`}
                >
                  <button
                    type="button"
                    role="tab"
                    id={tabId(tab)}
                    aria-selected={isSelected}
                    aria-controls={panelId}
                    aria-keyshortcuts={isGenerating ? undefined : 'Delete'}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => onActivate(tab)}
                    onKeyDown={(event) => handleKeyDown(event, tab)}
                    className={`${TAB_BUTTON} ${isGenerating ? 'text-accent-text' : ''}`}
                  >
                    {isGenerating ? (
                      <>
                        <span
                          aria-hidden
                          className="size-3 animate-step-spin rounded-full border-2 border-line border-t-accent"
                        />
                        {t('generating')}
                      </>
                    ) : (
                      <>
                        {isSelected && (
                          <span
                            aria-hidden
                            className="size-1.5 rounded-full bg-ink"
                          />
                        )}
                        {ARTIFACT_FILES[tab]}
                      </>
                    )}
                  </button>
                  {!isGenerating && (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={t('close', { file: ARTIFACT_FILES[tab] })}
                      onClick={() => onClose(tab)}
                      className="mr-1.5 grid size-6 place-items-center rounded-sm text-muted transition-[color,background-color] duration-(--duration-fast) hover:bg-soft hover:text-ink pointer-coarse:size-11"
                    >
                      <X
                        aria-hidden
                        size={14}
                        strokeWidth={ICON_STROKE_WIDTH}
                      />
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
      {trailing && (
        <div className="ml-auto flex shrink-0 items-center pr-3">
          {trailing}
        </div>
      )}
    </div>
  )
}

export default CanvasTabs

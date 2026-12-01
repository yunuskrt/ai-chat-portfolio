import React, {
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react'
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { POPUP_MOTION, POPUP_OFFSET } from '@/components/ui/styles'

const TOOLTIP_DELAY_MS = 300

type TooltipSide = ComponentProps<typeof BaseTooltip.Positioner>['side']

type TooltipProviderProps = { children: ReactNode }

export const TooltipProvider = ({ children }: TooltipProviderProps) => {
  return (
    <BaseTooltip.Provider delay={TOOLTIP_DELAY_MS}>
      {children}
    </BaseTooltip.Provider>
  )
}

type TooltipProps = {
  label: string
  children: ReactElement
  side?: TooltipSide
}

export const Tooltip = ({ label, children, side = 'bottom' }: TooltipProps) => {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger delay={TOOLTIP_DELAY_MS} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={POPUP_OFFSET}>
          <BaseTooltip.Popup
            className={`rounded-sm bg-ink px-2 py-1 text-xs font-medium text-pane shadow-2 data-instant:transition-none ${POPUP_MOTION}`}
          >
            {label}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  )
}

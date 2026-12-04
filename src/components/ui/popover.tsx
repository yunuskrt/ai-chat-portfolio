import React, { type ComponentProps, type ReactNode } from 'react'
import { Popover as BasePopover } from '@base-ui/react/popover'
import {
  POPUP_MOTION,
  POPUP_OFFSET,
  POPUP_SURFACE,
} from '@/components/ui/styles'

type PopoverRootProps = ComponentProps<typeof BasePopover.Root>

export const PopoverRoot = (props: PopoverRootProps) => {
  return <BasePopover.Root {...props} />
}

type PopoverTriggerProps = ComponentProps<typeof BasePopover.Trigger>

export const PopoverTrigger = (props: PopoverTriggerProps) => {
  return <BasePopover.Trigger {...props} />
}

type PopoverCloseProps = ComponentProps<typeof BasePopover.Close>

export const PopoverClose = (props: PopoverCloseProps) => {
  return <BasePopover.Close {...props} />
}

type PositionerProps = ComponentProps<typeof BasePopover.Positioner>

type PopoverPopupProps = {
  children: ReactNode
  side?: PositionerProps['side']
  align?: PositionerProps['align']
  className?: string
  label?: string
}

export const PopoverPopup = ({
  children,
  side = 'bottom',
  align = 'end',
  className = '',
  label,
}: PopoverPopupProps) => {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side={side}
        align={align}
        sideOffset={POPUP_OFFSET}
      >
        <BasePopover.Popup
          aria-label={label}
          className={`${POPUP_SURFACE} ${POPUP_MOTION} p-3 ${className}`}
        >
          {children}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  )
}

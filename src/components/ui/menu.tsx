import React, { type ComponentProps, type ReactNode } from 'react'
import { Menu as BaseMenu } from '@base-ui/react/menu'
import {
  POPUP_MOTION,
  POPUP_OFFSET,
  POPUP_SURFACE,
} from '@/components/ui/styles'

type MenuRootProps = ComponentProps<typeof BaseMenu.Root>

export const MenuRoot = (props: MenuRootProps) => {
  return <BaseMenu.Root {...props} />
}

type MenuTriggerProps = ComponentProps<typeof BaseMenu.Trigger>

export const MenuTrigger = (props: MenuTriggerProps) => {
  return <BaseMenu.Trigger {...props} />
}

type PositionerProps = ComponentProps<typeof BaseMenu.Positioner>

type MenuPopupProps = {
  children: ReactNode
  side?: PositionerProps['side']
  align?: PositionerProps['align']
}

export const MenuPopup = ({
  children,
  side = 'bottom',
  align = 'end',
}: MenuPopupProps) => {
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner side={side} align={align} sideOffset={POPUP_OFFSET}>
        <BaseMenu.Popup
          className={`${POPUP_SURFACE} ${POPUP_MOTION} min-w-44 py-1`}
        >
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  )
}

type MenuItemProps = Omit<ComponentProps<typeof BaseMenu.Item>, 'className'>

export const MenuItem = (props: MenuItemProps) => {
  return (
    <BaseMenu.Item
      className="mx-1 flex h-9.5 cursor-default items-center gap-2 rounded-sm px-3 text-ui outline-hidden select-none data-disabled:text-muted data-highlighted:bg-soft pointer-coarse:h-11"
      {...props}
    />
  )
}

type MenuSeparatorProps = {}

export const MenuSeparator = ({}: MenuSeparatorProps) => {
  return <BaseMenu.Separator className="mx-1 my-1 h-px bg-line" />
}

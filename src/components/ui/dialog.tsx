import React, { type ComponentProps, type ReactNode } from 'react'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'

type DialogRootProps = ComponentProps<typeof BaseDialog.Root>

export const DialogRoot = (props: DialogRootProps) => {
  return <BaseDialog.Root {...props} />
}

type DialogTriggerProps = ComponentProps<typeof BaseDialog.Trigger>

export const DialogTrigger = (props: DialogTriggerProps) => {
  return <BaseDialog.Trigger {...props} />
}

type DialogCloseProps = ComponentProps<typeof BaseDialog.Close>

export const DialogClose = (props: DialogCloseProps) => {
  return <BaseDialog.Close {...props} />
}

type DialogPortalProps = { children: ReactNode }

export const DialogPortal = ({ children }: DialogPortalProps) => {
  return <BaseDialog.Portal>{children}</BaseDialog.Portal>
}

type DialogBackdropProps = {
  // A nested dialog draws no backdrop unless forced
  forceRender?: boolean
}

// iOS 26+ Safari: an absolute backdrop covers the whole visual viewport
export const DialogBackdrop = ({ forceRender }: DialogBackdropProps) => {
  return (
    <BaseDialog.Backdrop
      forceRender={forceRender}
      className="fixed inset-0 min-h-dvh bg-scrim transition-opacity duration-(--duration-base) data-ending-style:opacity-0 data-starting-style:opacity-0 supports-[-webkit-touch-callout:none]:absolute"
    />
  )
}

type DialogPopupProps = { children: ReactNode }

export const DialogPopup = ({ children }: DialogPopupProps) => {
  return (
    <DialogPortal>
      <DialogBackdrop />
      <BaseDialog.Popup className="fixed top-1/2 left-1/2 flex w-96 max-w-[calc(100vw-2rem)] -translate-1/2 flex-col gap-4 rounded-xl border border-line bg-card p-6 text-ink shadow-3 outline-hidden transition-[opacity,scale] duration-(--duration-base) ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0">
        {children}
      </BaseDialog.Popup>
    </DialogPortal>
  )
}

type DialogTitleProps = { children: ReactNode }

export const DialogTitle = ({ children }: DialogTitleProps) => {
  return (
    <BaseDialog.Title className="text-lg font-semibold tracking-tight">
      {children}
    </BaseDialog.Title>
  )
}

type DialogDescriptionProps = { children: ReactNode }

export const DialogDescription = ({ children }: DialogDescriptionProps) => {
  return (
    <BaseDialog.Description className="text-muted">
      {children}
    </BaseDialog.Description>
  )
}

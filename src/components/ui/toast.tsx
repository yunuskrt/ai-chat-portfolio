'use client'

import React, { type ReactNode } from 'react'
import { Toast as BaseToast } from '@base-ui/react/toast'
import { Check } from 'lucide-react'

// matches --duration-toast-hold in globals.css
export const TOAST_HOLD_MS = 2400

export const useToastManager = BaseToast.useToastManager

type ToastListProps = {}

const ToastList = ({}: ToastListProps) => {
  const { toasts } = BaseToast.useToastManager()

  return toasts.map((toast) => (
    <BaseToast.Root
      key={toast.id}
      toast={toast}
      className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-ui font-medium text-pane shadow-3 transition-[opacity,translate] duration-(--duration-base) ease-out data-ending-style:opacity-0 data-limited:hidden data-starting-style:translate-y-2 data-starting-style:opacity-0"
    >
      {toast.type === 'success' && <Check aria-hidden className="size-4" />}
      <BaseToast.Title />
    </BaseToast.Root>
  ))
}

type ToastProviderProps = { children: ReactNode }

export const ToastProvider = ({ children }: ToastProviderProps) => {
  return (
    <BaseToast.Provider timeout={TOAST_HOLD_MS}>
      {children}
      <BaseToast.Portal>
        {/* z-10: overlays stack by DOM order; the toast must top the sheet */}
        <BaseToast.Viewport className="fixed inset-x-0 bottom-6 z-10 mx-auto flex w-max max-w-[calc(100vw-2rem)] flex-col items-center gap-2">
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  )
}

'use client'

import React, { useState } from 'react'
import {
  ArrowUp,
  Download,
  Ellipsis,
  MessageSquare,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { PreviewSection } from '@/components/dev/ThemePreview'
import ThemeToggle from '@/components/workspace/ThemeToggle'
import { Button, ButtonLabel, buttonClasses } from '@/components/ui/button'
import {
  DialogClose,
  DialogDescription,
  DialogPopup,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  MenuItem,
  MenuPopup,
  MenuRoot,
  MenuSeparator,
  MenuTrigger,
} from '@/components/ui/menu'
import {
  PopoverClose,
  PopoverPopup,
  PopoverRoot,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ToastProvider, useToastManager } from '@/components/ui/toast'
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'

const LABEL_CLASSES = 'font-mono text-xs text-muted'

type ButtonsDemoProps = {}

export const ButtonsDemo = ({}: ButtonsDemoProps) => {
  return (
    <PreviewSection id="buttons" title="Buttons">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary">
          <Download aria-hidden className="size-4" />
          <ButtonLabel>Download CV</ButtonLabel>
        </Button>
        <Button variant="secondary">See AI projects</Button>
        <Button variant="ghost">Contact</Button>
        <Button variant="send" aria-label="Send">
          <ArrowUp aria-hidden className="size-4" />
        </Button>
        <Button variant="icon" aria-label="Settings">
          <SlidersHorizontal aria-hidden className="size-4" />
        </Button>
        <Button variant="secondary" disabled>
          Disabled
        </Button>
        <a href="#buttons" className={buttonClasses('secondary')}>
          Link styled as a button
        </a>
      </div>
      <div className="mt-5 w-40 rounded-lg border border-dashed border-line-strong p-2">
        <p className={LABEL_CLASSES}>160px slot</p>
        <Button variant="primary" className="mt-2">
          <Download aria-hidden className="size-4" />
          <ButtonLabel>Télécharger le CV en français</ButtonLabel>
        </Button>
      </div>
    </PreviewSection>
  )
}

type OverlaysDemoProps = {}

export const OverlaysDemo = ({}: OverlaysDemoProps) => {
  const [lastAction, setLastAction] = useState('none')

  return (
    <PreviewSection id="overlays" title="Tooltip · Popover · Menu · Dialog">
      <TooltipProvider>
        <div className="flex flex-wrap items-center gap-3">
          <Tooltip label="Chat view">
            <Button variant="icon" aria-label="Chat view">
              <MessageSquare aria-hidden className="size-4" />
            </Button>
          </Tooltip>

          <PopoverRoot>
            <PopoverTrigger render={<Button variant="secondary" />}>
              Settings popover
            </PopoverTrigger>
            <PopoverPopup className="flex w-64 flex-col gap-3">
              <p className={LABEL_CLASSES}>Theme</p>
              <ThemeToggle />
              <PopoverClose render={<Button variant="ghost" />}>
                Close
              </PopoverClose>
            </PopoverPopup>
          </PopoverRoot>

          <MenuRoot>
            <MenuTrigger render={<Button variant="icon" aria-label="More" />}>
              <Ellipsis aria-hidden className="size-4" />
            </MenuTrigger>
            <MenuPopup>
              <MenuItem onClick={() => setLastAction('Show everything')}>
                Show everything
              </MenuItem>
              <MenuSeparator />
              <MenuItem onClick={() => setLastAction('Contact')}>
                Contact
              </MenuItem>
            </MenuPopup>
          </MenuRoot>

          <DialogRoot>
            <DialogTrigger render={<Button variant="secondary" />}>
              Open dialog
            </DialogTrigger>
            <DialogPopup>
              <div className="flex items-start justify-between gap-4">
                <DialogTitle>Featured projects</DialogTitle>
                <DialogClose
                  render={<Button variant="icon" aria-label="Close" />}
                >
                  <X aria-hidden className="size-4" />
                </DialogClose>
              </div>
              <DialogDescription>
                Focus stays inside. Esc or a click on the scrim closes it.
              </DialogDescription>
              <div className="flex justify-end gap-2">
                <DialogClose render={<Button variant="secondary" />}>
                  Cancel
                </DialogClose>
                <DialogClose render={<Button variant="primary" />}>
                  Done
                </DialogClose>
              </div>
            </DialogPopup>
          </DialogRoot>
        </div>
      </TooltipProvider>
      <p className={`${LABEL_CLASSES} mt-4`}>last menu action: {lastAction}</p>
    </PreviewSection>
  )
}

type ToastTriggerProps = {}

const ToastTrigger = ({}: ToastTriggerProps) => {
  const toastManager = useToastManager()

  return (
    <Button
      variant="secondary"
      onClick={() =>
        toastManager.add({ title: 'Email copied', type: 'success' })
      }
    >
      Show toast
    </Button>
  )
}

type ToastDemoProps = {}

export const ToastDemo = ({}: ToastDemoProps) => {
  return (
    <PreviewSection id="toast" title="Toast">
      <ToastProvider>
        <ToastTrigger />
      </ToastProvider>
    </PreviewSection>
  )
}

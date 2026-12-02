'use client'

import { useEffect, type RefObject } from 'react'

const isTextField = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

// onReveal shows the composer first when its pane is hidden
export const useSlashShortcut = (
  inputRef: RefObject<HTMLInputElement | null>,
  isEnabled: boolean,
  onReveal?: () => void,
) => {
  useEffect(() => {
    if (!isEnabled) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.defaultPrevented || event.isComposing)
        return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isTextField(event.target)) return
      event.preventDefault()
      onReveal?.()
      inputRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [inputRef, isEnabled, onReveal])
}

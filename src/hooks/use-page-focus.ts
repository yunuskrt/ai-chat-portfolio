'use client'

import { useEffect } from 'react'

let isFocusPending = false

// Called before an in-app navigation that removes the focused control
export const requestPageFocus = () => {
  isFocusPending = true
}

// The hidden kept-alive page keeps its h1, so only a shown one counts
const shownHeading = () =>
  Array.from(document.querySelectorAll<HTMLElement>('h1')).find(
    (heading) => heading.getClientRects().length > 0,
  )

export const usePageFocus = () => {
  useEffect(() => {
    if (!isFocusPending) return
    isFocusPending = false
    shownHeading()?.focus()
  }, [])
}

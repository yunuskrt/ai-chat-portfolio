'use client'

import { useEffect, useRef } from 'react'
import type { ActiveTab } from '@/lib/chat/tabs'
import type { ArtifactId } from '@/lib/content/schemas'
import { prefersReducedMotion } from '@/lib/motion'
import { scrollToAnchor } from '@/lib/scroll'

export type AnchorJump = { artifact: ArtifactId; anchor: string; seq: number }

const CITED = 'data-cited'

// Restarts the CSS ring even when the same anchor is cited twice
const playRing = (target: HTMLElement) => {
  target.removeAttribute(CITED)
  void target.offsetWidth
  target.setAttribute(CITED, '')
  target.addEventListener('animationend', () => target.removeAttribute(CITED), {
    once: true,
  })
}

// Root is state, so a portal body that mounts late still gets the jump
export const useAnchorJump = (
  root: HTMLElement | null,
  shown: ActiveTab | null,
  jump: AnchorJump | null,
) => {
  const doneSeq = useRef(0)

  useEffect(() => {
    if (!root || !jump || jump.artifact !== shown) return
    // A hidden panel (the canvas on mobile) would keep a ring that never ran
    if (root.getClientRects().length === 0) return
    if (jump.seq === doneSeq.current) return
    doneSeq.current = jump.seq
    const target = scrollToAnchor(root, jump.anchor)
    if (target && !prefersReducedMotion()) playRing(target)
  }, [root, shown, jump])
}

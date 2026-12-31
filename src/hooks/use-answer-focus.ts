'use client'

import { useEffect, useRef } from 'react'
import type { Message } from '@/lib/chat/reducer'
import type { ArtifactId } from '@/lib/content/schemas'

// A model answer about one item lands on it, if the canvas already shows
export const useAnswerFocus = (
  messages: readonly Message[],
  isCanvasShown: boolean,
  onJump: (artifact: ArtifactId, anchor: string) => void,
) => {
  const handled = useRef<string | null>(null)
  const last = messages.at(-1)
  const finished =
    last?.kind === 'assistant' && last.phase === 'done' ? last : null

  useEffect(() => {
    if (!finished || handled.current === finished.id) return
    handled.current = finished.id
    const { artifact, focus } = finished.generated ?? {}
    if (isCanvasShown && artifact && focus) onJump(artifact, focus)
  }, [finished, isCanvasShown, onJump])
}

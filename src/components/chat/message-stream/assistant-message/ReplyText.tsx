import React from 'react'
import type { ReplySegment } from '@/lib/chat/reply'

type Props = {
  segments: ReplySegment[]
  isStreaming?: boolean
}

const ReplyText = ({ segments, isStreaming = false }: Props) => {
  return (
    <p className="text-base break-words text-ink">
      {segments.map((segment, index) => {
        switch (segment.kind) {
          case 'bold':
            return (
              <strong key={index} className="font-semibold">
                {segment.text}
              </strong>
            )
          case 'code':
            return (
              <code
                key={index}
                className="rounded-xs border border-line bg-soft px-1 font-mono text-[0.9em]"
              >
                {segment.text}
              </code>
            )
          case 'text':
            return <React.Fragment key={index}>{segment.text}</React.Fragment>
        }
      })}
      {isStreaming && (
        <span
          aria-hidden
          className="ml-0.5 inline-block h-[1.1em] w-0.5 translate-y-[0.2em] animate-caret bg-accent motion-reduce:hidden"
        />
      )}
    </p>
  )
}

export default ReplyText

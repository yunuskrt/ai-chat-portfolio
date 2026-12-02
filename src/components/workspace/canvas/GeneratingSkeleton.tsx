import React from 'react'
import type { ArtifactId } from '@/lib/content/schemas'

type Props = {
  artifact: ArtifactId | null
}

const SHIMMER =
  'animate-shimmer bg-[linear-gradient(90deg,var(--yk-soft)_25%,var(--yk-card)_50%,var(--yk-soft)_75%)] bg-size-[200%_100%]'
const LINE_WIDTHS = ['w-2/5', 'w-1/2', 'w-4/5', 'w-3/5']
const PILL_WIDTHS = ['w-14', 'w-20', 'w-12']
const ROW_WIDTHS = ['w-3/5', 'w-4/5', 'w-1/2', 'w-2/3']
const CARD_COUNT = 3
const SECTION_COUNT = 2

// Project cards for projects.tsx, rows for every other artifact
const GeneratingSkeleton = ({ artifact }: Props) => {
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <span className={`h-6 w-48 rounded-sm ${SHIMMER}`} />
      {artifact === 'projects'
        ? Array.from({ length: CARD_COUNT }, (_, card) => (
            <div
              key={card}
              className="flex h-48 overflow-hidden rounded-xl border border-line bg-card"
            >
              <span className={`w-2/5 shrink-0 ${SHIMMER}`} />
              <div className="flex flex-1 flex-col gap-3 p-5">
                {LINE_WIDTHS.map((width) => (
                  <span
                    key={width}
                    className={`h-3 rounded-xs ${width} ${SHIMMER}`}
                  />
                ))}
                <div className="mt-auto flex gap-2">
                  {PILL_WIDTHS.map((width) => (
                    <span
                      key={width}
                      className={`h-6 rounded-xs ${width} ${SHIMMER}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))
        : Array.from({ length: SECTION_COUNT }, (_, section) => (
            <div
              key={section}
              className="flex flex-col rounded-xl border border-line bg-card px-6 py-5"
            >
              <span className={`mb-2 h-4 w-32 rounded-xs ${SHIMMER}`} />
              {ROW_WIDTHS.map((width) => (
                <div
                  key={width}
                  className="flex h-12 items-center border-b border-line last:border-b-0"
                >
                  <span className={`h-3 rounded-xs ${width} ${SHIMMER}`} />
                </div>
              ))}
            </div>
          ))}
    </div>
  )
}

export default GeneratingSkeleton

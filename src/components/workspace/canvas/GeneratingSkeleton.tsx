import React from 'react'

type Props = {}

const SHIMMER =
  'animate-shimmer bg-[linear-gradient(90deg,var(--yk-soft)_25%,var(--yk-card)_50%,var(--yk-soft)_75%)] bg-size-[200%_100%]'
const LINE_WIDTHS = ['w-2/5', 'w-1/2', 'w-4/5', 'w-3/5']
const PILL_WIDTHS = ['w-14', 'w-20', 'w-12']
const CARD_COUNT = 3

const GeneratingSkeleton = ({}: Props) => {
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <span className={`h-6 w-48 rounded-sm ${SHIMMER}`} />
      {Array.from({ length: CARD_COUNT }, (_, card) => (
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
      ))}
    </div>
  )
}

export default GeneratingSkeleton

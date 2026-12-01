import React from 'react'
import { useTranslations } from 'next-intl'

type Props = {
  areas: string[]
}

const FADE_END =
  '[mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)]'

const ContextBar = ({ areas }: Props) => {
  const t = useTranslations('workspace.contextBar')

  return (
    <div className="flex h-10 shrink-0 items-center gap-2 border-b border-line bg-soft px-4 text-sm text-muted @split:px-5">
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-success" />
      <p className="truncate @split:hidden">{t('disclosure')}</p>
      <p className="hidden shrink-0 @split:block">{t('loaded')}</p>
      <ul
        className={`hidden min-w-0 flex-1 gap-1.5 overflow-hidden @split:flex ${FADE_END}`}
      >
        {areas.map((area) => (
          <li
            key={area}
            className="shrink-0 rounded-full border border-line bg-pane px-2 text-xs leading-5 text-ink"
          >
            {area}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ContextBar

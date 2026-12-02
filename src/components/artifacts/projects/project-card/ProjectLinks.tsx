import React from 'react'
import { ArrowUpRight, Code } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { ButtonLabel, buttonClasses } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { getLinkKind } from '@/lib/content/derived'

type Props = {
  links: { label: string; url: string }[]
}

const ICON = 'size-4'

const ProjectLinks = ({ links }: Props) => {
  const t = useTranslations('artifacts.projects')

  return (
    <div className="flex max-w-full flex-wrap gap-2">
      {links.map(({ label, url }) => {
        const isCode = getLinkKind(url) === 'code'
        return (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses(isCode ? 'secondary' : 'primary')}
          >
            {isCode && (
              <Code
                aria-hidden
                className={ICON}
                strokeWidth={ICON_STROKE_WIDTH}
              />
            )}
            <ButtonLabel>{label}</ButtonLabel>
            {!isCode && (
              <ArrowUpRight
                aria-hidden
                className={ICON}
                strokeWidth={ICON_STROKE_WIDTH}
              />
            )}
            <span className="sr-only"> {t('newTab')}</span>
          </a>
        )
      })}
    </div>
  )
}

export default ProjectLinks

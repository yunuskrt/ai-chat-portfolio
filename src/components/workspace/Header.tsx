import React from 'react'
import { Download } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { ButtonLabel, buttonClasses } from '@/components/ui/button'
import Avatar from '@/components/workspace/Avatar'
import HeaderShortcuts from '@/components/workspace/header/HeaderShortcuts'
import MoreMenu from '@/components/workspace/header/MoreMenu'
import SettingsPopover from '@/components/workspace/SettingsPopover'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { getInitials } from '@/lib/content/derived'

type Props = {
  name: string
  role: string
  photo: string
  cv: string
}

const Header = ({ name, role, photo, cv }: Props) => {
  const t = useTranslations('workspace.header')

  return (
    <header className="flex h-15 shrink-0 items-center gap-3 border-b border-line bg-pane px-4 @split:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar photo={photo} initials={getInitials(name)} />
        <div className="min-w-0">
          {/* Focus target after a language switch; not a Tab stop */}
          <h1
            tabIndex={-1}
            className="truncate text-md font-semibold tracking-tight text-ink outline-hidden"
          >
            {name}
          </h1>
          <p className="truncate text-sm text-muted">{role}</p>
        </div>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <HeaderShortcuts />
        <div className="hidden @split:block @header:hidden no-js:hidden!">
          <MoreMenu />
        </div>
        <a
          href={cv}
          download
          aria-label={t('downloadCv')}
          className={buttonClasses('primary', 'px-3.5')}
        >
          <Download
            aria-hidden
            className="size-4"
            strokeWidth={ICON_STROKE_WIDTH}
          />
          <ButtonLabel>
            <span className="@split:hidden">{t('cv')}</span>
            <span className="hidden @split:inline">{t('downloadCv')}</span>
          </ButtonLabel>
        </a>
        <div className="@split:hidden no-js:hidden">
          <SettingsPopover variant="bordered" hasShortcuts />
        </div>
      </div>
    </header>
  )
}

export default Header

import React from 'react'
import { Download } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { ButtonLabel, buttonClasses } from '@/components/ui/button'
import Avatar from '@/components/workspace/Avatar'
import HeaderShortcuts from '@/components/workspace/header/HeaderShortcuts'
import LanguageSwitcher from '@/components/workspace/header/LanguageSwitcher'
import MoreMenu from '@/components/workspace/header/MoreMenu'
import SettingsPopover from '@/components/workspace/header/SettingsPopover'
import ViewToggle from '@/components/workspace/header/ViewToggle'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import StatusPill from '@/components/workspace/StatusPill'
import ThemeToggle from '@/components/workspace/ThemeToggle'
import { getInitials } from '@/lib/content/derived'

type Props = {
  name: string
  role: string
  location: string
  status: string
  photo: string
  cv: string
}

const DIVIDER = 'hidden h-6 w-px shrink-0 bg-line @split:block'

const Header = ({ name, role, location, status, photo, cv }: Props) => {
  const t = useTranslations('workspace.header')

  return (
    <header className="flex h-15 shrink-0 items-center gap-3 border-b border-line bg-pane px-4 @split:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar photo={photo} initials={getInitials(name)} />
        <div className="min-w-0">
          <p className="truncate text-md font-semibold tracking-tight text-ink">
            {name}
          </p>
          <p className="truncate text-sm text-muted">
            <span className="@split:hidden">
              {role} · {location}
            </span>
            <span className="hidden @split:inline">
              {t('copilot')} · {role}
            </span>
          </p>
        </div>
      </div>

      <StatusPill text={status} className="hidden @status:flex" />

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <ViewToggle />
        <span aria-hidden className={DIVIDER} />
        <HeaderShortcuts />
        <div className="hidden @split:block @header:hidden">
          <MoreMenu />
        </div>
        <span aria-hidden className={DIVIDER} />
        <div className="hidden items-center gap-2 @split:flex">
          <LanguageSwitcher />
          <ThemeToggle />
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
        <div className="@split:hidden">
          <SettingsPopover />
        </div>
      </div>
    </header>
  )
}

export default Header

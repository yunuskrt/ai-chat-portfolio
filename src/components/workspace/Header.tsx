import React from 'react'
import { Download } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button, ButtonLabel, buttonClasses } from '@/components/ui/button'
import Avatar from '@/components/workspace/header/Avatar'
import LanguageSwitcher from '@/components/workspace/header/LanguageSwitcher'
import MoreMenu from '@/components/workspace/header/MoreMenu'
import SettingsPopover from '@/components/workspace/header/SettingsPopover'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import ThemeToggle from '@/components/workspace/ThemeToggle'
import { getInitials } from '@/lib/content/derived'

type Props = {
  name: string
  role: string
  location: string
  status: string
  photo: string
  cv: string
  onShowEverything?: () => void
  onContact?: () => void
}

const DIVIDER = 'hidden h-6 w-px shrink-0 bg-line @split:block'

const Header = ({
  name,
  role,
  location,
  status,
  photo,
  cv,
  onShowEverything,
  onContact,
}: Props) => {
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

      <p className="hidden min-w-0 items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-sm font-medium text-success @status:flex">
        <span
          aria-hidden
          className="size-1.5 shrink-0 rounded-full bg-success"
        />
        <span className="truncate">{status}</span>
      </p>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <div className="hidden items-center gap-1 @header:flex">
          <Button variant="ghost" onClick={onShowEverything}>
            <ButtonLabel>{t('showEverything')}</ButtonLabel>
          </Button>
          <Button variant="ghost" onClick={onContact}>
            <ButtonLabel>{t('contact')}</ButtonLabel>
          </Button>
        </div>
        <div className="hidden @split:block @header:hidden">
          <MoreMenu onShowEverything={onShowEverything} onContact={onContact} />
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
          <SettingsPopover
            onShowEverything={onShowEverything}
            onContact={onContact}
          />
        </div>
      </div>
    </header>
  )
}

export default Header

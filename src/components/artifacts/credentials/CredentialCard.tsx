import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import CredentialImage from '@/components/artifacts/credentials/credential-card/CredentialImage'
import type { CredentialKind } from '@/components/artifacts/credentials/shared'
import StackPills from '@/components/artifacts/StackPills'
import { ButtonLabel, buttonClasses } from '@/components/ui/button'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'
import { formatYear } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  kind: CredentialKind
  credential: ResolvedPortfolio['badges'][number]
}

const CredentialCard = ({ kind, credential }: Props) => {
  const t = useTranslations('artifacts.credentials')
  const links = useTranslations('artifacts.links')
  const locale = useLocale()
  const { id, name, issuer, date, level, purpose, skills, image } = credential
  const { pdf, verifyUrl } = credential
  const caption = `${issuer} · ${formatYear(date, locale)}`
  const actions = [
    ...(pdf ? [{ href: pdf, label: t('viewPdf') }] : []),
    ...(verifyUrl ? [{ href: verifyUrl, label: t('verify') }] : []),
  ]

  return (
    <li
      data-anchor={id}
      className="flex flex-col overflow-hidden rounded-lg border border-line bg-card"
    >
      <CredentialImage
        kind={kind}
        src={image}
        alt={t(`${kind}.image`, { name })}
        name={name}
        caption={caption}
      />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-col gap-1">
          <h4 className="text-md font-semibold tracking-tight">{name}</h4>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ui text-muted">
            {caption}
            {level && (
              <span className="rounded-xs bg-soft px-2 py-0.5 font-mono text-xs text-muted">
                {level}
              </span>
            )}
          </p>
        </div>
        <p className="text-base text-muted">{purpose}</p>
        <StackPills items={skills} />
        {actions.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-2 pt-1">
            {actions.map((action) => (
              <a
                key={action.href}
                href={action.href}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses('secondary')}
              >
                <ButtonLabel>{action.label}</ButtonLabel>
                <ArrowUpRight
                  aria-hidden
                  className="size-4"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
                <span className="sr-only">{` ${name}, ${links('newTab')}`}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </li>
  )
}

export default CredentialCard

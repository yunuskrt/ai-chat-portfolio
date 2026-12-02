import React from 'react'
import { useTranslations } from 'next-intl'
import CvBlock from '@/components/artifacts/contact/CvBlock'
import EmailRow from '@/components/artifacts/contact/EmailRow'
import LinkRow from '@/components/artifacts/contact/LinkRow'
import StatusPill from '@/components/workspace/StatusPill'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  contact: ResolvedPortfolio['contact']
  status: string
  cv: string
}

const Contact = ({ contact, status, cv }: Props) => {
  const t = useTranslations('artifacts.contact')
  const { email, location, links } = contact

  return (
    <section
      data-anchor="contact"
      className="@container rounded-2xl border border-line bg-card shadow-1"
    >
      <div className="flex flex-col gap-5 p-5 @card:p-7">
        <div className="flex flex-col gap-2.5">
          <h3 className="text-2xl font-semibold tracking-tight">
            {t('title')}
          </h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <StatusPill text={status} className="flex shrink-0" />
            <p className="text-ui text-muted">{location}</p>
          </div>
        </div>
        <div className="flex flex-col gap-2.5">
          <EmailRow email={email} />
          {links.length > 0 && (
            <ul className="flex flex-col gap-2.5">
              {links.map(({ label, url }) => (
                <LinkRow key={url} label={label} url={url} />
              ))}
            </ul>
          )}
          <CvBlock cv={cv} />
        </div>
      </div>
    </section>
  )
}

export default Contact

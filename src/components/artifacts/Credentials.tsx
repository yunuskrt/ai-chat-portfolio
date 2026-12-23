import React from 'react'
import { useTranslations } from 'next-intl'
import CredentialCard from '@/components/artifacts/credentials/CredentialCard'
import EducationRow from '@/components/artifacts/credentials/EducationRow'
import type { CredentialKind } from '@/components/artifacts/credentials/shared'
import SpokenLanguages from '@/components/artifacts/credentials/SpokenLanguages'
import { CARD_GRID, ROW_LIST } from '@/components/artifacts/credentials/styles'
import SectionCard from '@/components/artifacts/SectionCard'
import { sortCredentials } from '@/lib/content/derived'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  certificates: ResolvedPortfolio['certificates']
  badges: ResolvedPortfolio['badges']
  education: ResolvedPortfolio['education']
  languages: ResolvedPortfolio['profile']['spokenLanguages']
}

const Credentials = ({ certificates, badges, education, languages }: Props) => {
  const t = useTranslations('artifacts.credentials')

  const credentialCards = (
    kind: CredentialKind,
    items: ResolvedPortfolio['badges'],
  ) =>
    items.length > 0 && (
      <SectionCard title={t(`${kind}.title`)} anchor={kind}>
        <ul className={CARD_GRID}>
          {sortCredentials(items).map((item) => (
            <CredentialCard key={item.id} kind={kind} credential={item} />
          ))}
        </ul>
      </SectionCard>
    )

  return (
    <>
      {credentialCards('certificates', certificates)}
      {credentialCards('badges', badges)}
      {education.length > 0 && (
        <SectionCard title={t('education.title')} anchor="education">
          <ul className={ROW_LIST}>
            {education.map((entry) => (
              <EducationRow
                key={`${entry.school}-${entry.start}`}
                entry={entry}
              />
            ))}
          </ul>
        </SectionCard>
      )}
      {languages.length > 0 && (
        <SectionCard title={t('languages.title')} anchor="languages">
          <SpokenLanguages languages={languages} />
        </SectionCard>
      )}
    </>
  )
}

export default Credentials

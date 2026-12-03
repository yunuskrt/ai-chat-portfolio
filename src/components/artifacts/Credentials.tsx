import React from 'react'
import { useTranslations } from 'next-intl'
import CertificateRow from '@/components/artifacts/credentials/CertificateRow'
import EducationRow from '@/components/artifacts/credentials/EducationRow'
import SpokenLanguages from '@/components/artifacts/credentials/SpokenLanguages'
import { ROW_LIST } from '@/components/artifacts/credentials/styles'
import SectionCard from '@/components/artifacts/SectionCard'
import { TWO_COLUMNS } from '@/components/artifacts/styles'
import type { ResolvedPortfolio } from '@/lib/content/load'

type Props = {
  certificates: ResolvedPortfolio['certificates']
  education: ResolvedPortfolio['education']
  languages: ResolvedPortfolio['profile']['spokenLanguages']
}

const Credentials = ({ certificates, education, languages }: Props) => {
  const t = useTranslations('artifacts.credentials')

  const certificateCard = certificates.length > 0 && (
    <SectionCard title={t('certificates.title')} anchor="certificates">
      <ul className={ROW_LIST}>
        {certificates.map((certificate) => (
          <CertificateRow
            key={certificate.verifyUrl}
            certificate={certificate}
          />
        ))}
      </ul>
    </SectionCard>
  )
  const educationCard = education.length > 0 && (
    <SectionCard title={t('education.title')} anchor="education">
      <ul className={ROW_LIST}>
        {education.map((entry) => (
          <EducationRow key={`${entry.school}-${entry.start}`} entry={entry} />
        ))}
      </ul>
    </SectionCard>
  )

  return (
    <>
      {certificateCard && educationCard ? (
        <div className={TWO_COLUMNS}>
          {certificateCard}
          {educationCard}
        </div>
      ) : (
        certificateCard || educationCard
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

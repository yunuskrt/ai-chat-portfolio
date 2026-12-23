import React from 'react'
import Image from 'next/image'
import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { ASPECT } from '@/components/artifacts/credentials/credential-card/credential-image/styles'
import type { CredentialKind } from '@/components/artifacts/credentials/shared'
import { ButtonLabel, buttonClasses } from '@/components/ui/button'
import { DialogBackdrop, DialogPortal } from '@/components/ui/dialog'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'

type Props = {
  kind: CredentialKind
  src: string
  alt: string
  name: string
  caption: string
}

// A page needs the wide frame; a badge reads at a smaller square
const WIDTH: Record<CredentialKind, string> = {
  certificates: 'w-[min(90vw,72rem)]',
  badges: 'w-[min(90vw,32rem)]',
}

const CredentialPreview = ({ kind, src, alt, name, caption }: Props) => {
  const t = useTranslations('artifacts.credentials.preview')

  return (
    <DialogPortal>
      {/* Inside the mobile sheet, the scrim must also cover the sheet */}
      <DialogBackdrop forceRender />
      <BaseDialog.Popup
        className={`fixed top-1/2 left-1/2 flex max-h-[calc(100dvh-2rem)] -translate-1/2 flex-col gap-4 rounded-xl border border-line bg-card p-4 text-ink shadow-3 outline-hidden transition-[opacity,scale] duration-(--duration-base) ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 ${WIDTH[kind]}`}
      >
        <div
          className={`relative max-h-[75dvh] w-full rounded-lg bg-soft ${ASPECT[kind]}`}
        >
          <Image
            src={src}
            alt={alt}
            fill
            sizes="90vw"
            className="object-contain p-2"
          />
        </div>
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <BaseDialog.Title className="text-md font-semibold tracking-tight">
              {name}
            </BaseDialog.Title>
            <BaseDialog.Description className="mt-0.5 text-ui text-muted">
              {caption}
            </BaseDialog.Description>
          </div>
          <BaseDialog.Close className={buttonClasses('secondary')}>
            <X aria-hidden size={16} strokeWidth={ICON_STROKE_WIDTH} />
            <ButtonLabel>{t('close')}</ButtonLabel>
          </BaseDialog.Close>
        </div>
      </BaseDialog.Popup>
    </DialogPortal>
  )
}

export default CredentialPreview

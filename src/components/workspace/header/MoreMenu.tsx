import React from 'react'
import { Ellipsis } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import {
  MenuItem,
  MenuPopup,
  MenuRoot,
  MenuTrigger,
} from '@/components/ui/menu'
import { Tooltip } from '@/components/ui/tooltip'
import { ICON_STROKE_WIDTH } from '@/components/workspace/shared'

type Props = {
  onShowEverything?: () => void
  onContact?: () => void
}

const MoreMenu = ({ onShowEverything, onContact }: Props) => {
  const t = useTranslations('workspace.header')

  return (
    <MenuRoot>
      <Tooltip label={t('more')}>
        <MenuTrigger render={<Button variant="icon" aria-label={t('more')} />}>
          <Ellipsis
            aria-hidden
            className="size-4"
            strokeWidth={ICON_STROKE_WIDTH}
          />
        </MenuTrigger>
      </Tooltip>
      <MenuPopup>
        <MenuItem onClick={onShowEverything}>{t('showEverything')}</MenuItem>
        <MenuItem onClick={onContact}>{t('contact')}</MenuItem>
      </MenuPopup>
    </MenuRoot>
  )
}

export default MoreMenu

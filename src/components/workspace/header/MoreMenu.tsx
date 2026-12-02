'use client'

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
import { useWorkspaceActions } from '@/hooks/use-workspace-actions'

type Props = {}

const MoreMenu = ({}: Props) => {
  const t = useTranslations('workspace.header')
  const workspace = useWorkspaceActions()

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
        <MenuItem onClick={() => workspace?.open('everything')}>
          {t('showEverything')}
        </MenuItem>
        <MenuItem onClick={() => workspace?.open('contact')}>
          {t('contact')}
        </MenuItem>
      </MenuPopup>
    </MenuRoot>
  )
}

export default MoreMenu

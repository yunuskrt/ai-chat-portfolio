'use client'

import React, { type MouseEvent } from 'react'
import { useTranslations } from 'next-intl'
import type { EverythingGroup } from '@/components/artifacts/everything/shared'

type Props = {
  groups: EverythingGroup[]
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

const getScrollParent = (element: Element): Element | null => {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node)
    if (overflowY === 'auto' || overflowY === 'scroll') return node
  }
  return null
}

const PageNav = ({ groups }: Props) => {
  const t = useTranslations('artifacts.everything')

  const scrollTo = (event: MouseEvent<HTMLAnchorElement>, group: string) => {
    event.preventDefault()
    const root = event.currentTarget.closest('nav')?.parentElement
    const target = root?.querySelector(`[data-anchor="${group}"]`)
    const container = target && getScrollParent(target)
    if (!target || !container) return
    const offset =
      target.getBoundingClientRect().top - container.getBoundingClientRect().top
    container.scrollTo({
      top: container.scrollTop + offset,
      behavior: window.matchMedia(REDUCED_MOTION).matches ? 'auto' : 'smooth',
    })
  }

  return (
    <nav
      aria-label={t('onThisPage')}
      className="flex flex-wrap items-center gap-x-3 gap-y-2"
    >
      <span aria-hidden className="font-mono text-xs text-muted">
        {t('onThisPage')}
      </span>
      <ul className="flex flex-wrap gap-2">
        {groups.map((group) => (
          <li key={group}>
            <a
              href={`#${group}`}
              onClick={(event) => scrollTo(event, group)}
              className="inline-flex rounded-full border border-line bg-pane px-3 py-1 text-sm text-ink transition-[color,background-color] duration-(--duration-fast) hover:bg-soft"
            >
              {t(`nav.${group}`)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default PageNav

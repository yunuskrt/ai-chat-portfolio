'use client'

import { useSyncExternalStore } from 'react'

// Matches --container-split in globals.css; the shell spans the viewport
export const SPLIT_QUERY = '(min-width: 47.5rem)'

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(SPLIT_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const getSnapshot = () => window.matchMedia(SPLIT_QUERY).matches

const getServerSnapshot = () => false

export const useIsSplit = () =>
  useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

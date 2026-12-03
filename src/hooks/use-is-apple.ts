'use client'

import { useSyncExternalStore } from 'react'

const APPLE_PLATFORM = /mac|iphone|ipad|ipod/i

const noSubscribe = () => () => {}

// Decides ⌘ or Ctrl for shortcuts; never changes while the page is open
const getSnapshot = () => APPLE_PLATFORM.test(navigator.platform)

const getServerSnapshot = () => false

export const useIsApple = () =>
  useSyncExternalStore(noSubscribe, getSnapshot, getServerSnapshot)

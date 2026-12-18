'use client'

import { useSyncExternalStore } from 'react'

import { EMPTY_HISTORY, getReadingHistory, subscribeToReadingHistory } from '@/lib/reading-history'

const getServerHistory = () => EMPTY_HISTORY

/** Reading progress for every article opened in this browser. Empty until hydrated. */
export const useReadingHistory = () =>
  useSyncExternalStore(subscribeToReadingHistory, getReadingHistory, getServerHistory)

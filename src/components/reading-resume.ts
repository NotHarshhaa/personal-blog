'use client'

import { useEffect } from 'react'
import { toast } from 'sonner'

import { getArticleProgress, scrollToArticleProgress } from '@/lib/article-progress'
import { getReadingHistory, isInProgress, saveReadingProgress } from '@/lib/reading-history'

type ReadingResumeProps = {
  postId: string
}

const SAVE_INTERVAL_MS = 2000
const TOAST_DELAY_MS = 1200

/** Remembers how far the reader got, and offers to go back there on the next visit. */
export const ReadingResume = ({ postId }: ReadingResumeProps) => {
  useEffect(() => {
    const entry = getReadingHistory()[postId]
    if (!entry || !isInProgress(entry)) return

    const timer = setTimeout(() => {
      toast(`You were ${Math.round(entry.progress * 100)}% through this article`, {
        description: 'Pick up where you left off?',
        action: {
          label: 'Resume',
          onClick: () => scrollToArticleProgress(entry.progress)
        },
        duration: 8000
      })
    }, TOAST_DELAY_MS)

    return () => clearTimeout(timer)
  }, [postId])

  useEffect(() => {
    // Kept here because the article is already gone when this unmounts
    let latest: number | null = null
    let lastSaved = 0

    const save = () => {
      if (latest !== null) saveReadingProgress(postId, latest)
    }

    const handleScroll = () => {
      latest = getArticleProgress() ?? latest
      const now = Date.now()
      if (now - lastSaved < SAVE_INTERVAL_MS) return
      lastSaved = now
      save()
    }

    globalThis.addEventListener('scroll', handleScroll, { passive: true })
    // Unlike beforeunload, pagehide also fires on phones
    globalThis.addEventListener('pagehide', save)

    return () => {
      globalThis.removeEventListener('scroll', handleScroll)
      globalThis.removeEventListener('pagehide', save)
      save()
    }
  }, [postId])

  return null
}

export default ReadingResume

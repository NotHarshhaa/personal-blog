'use client'

import { useEffect, useState } from 'react'

import { getArticleProgress } from '@/lib/article-progress'

/** How far the reader is through the article text, from 0 to 1. */
export const useArticleProgress = () => {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      setProgress(getArticleProgress() ?? 0)
    }

    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update)
    }

    schedule()
    globalThis.addEventListener('scroll', schedule, { passive: true })
    globalThis.addEventListener('resize', schedule, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      globalThis.removeEventListener('scroll', schedule)
      globalThis.removeEventListener('resize', schedule)
    }
  }, [])

  return progress
}

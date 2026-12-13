'use client'

import { BookmarkIcon } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui'
import { useBookmarks } from '@/hooks/use-bookmarks'
import { cn } from '@/utils'

type BookmarkButtonProps = {
  post: {
    id: string
    title: string
    description?: string | null
    createdAt?: string | Date
    tags?: string[]
  }
  userId?: string | null
  initiallyBookmarked?: boolean
}

export const BookmarkButton = ({
  post,
  userId,
  initiallyBookmarked = false
}: BookmarkButtonProps) => {
  const initialBookmarks = useMemo(
    () =>
      initiallyBookmarked
        ? [
            {
              ...post,
              description: post.description ?? null,
              createdAt: post.createdAt
                ? new Date(post.createdAt).toISOString()
                : new Date().toISOString(),
              tags: post.tags ?? []
            }
          ]
        : [],
    [initiallyBookmarked, post]
  )
  const { isBookmarked, toggleBookmark, isLoaded } = useBookmarks(userId, initialBookmarks)
  const [isAnimating, setIsAnimating] = useState(false)
  const router = useRouter()
  const pathname = usePathname()

  const active = Boolean(userId && isBookmarked(post.id))

  const handleToggle = async () => {
    if (!userId) {
      toast.info('Please sign in to save articles to your bookmarks')
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`)
      return
    }

    setIsAnimating(true)
    await toggleBookmark(post)
    setTimeout(() => setIsAnimating(false), 300)
  }

  const getAriaLabel = () => {
    if (userId) {
      return active ? 'Remove bookmark' : 'Bookmark post'
    }
    return 'Sign in to bookmark post'
  }

  const getTooltip = () => {
    if (userId) {
      return active ? 'Remove bookmark' : 'Save for later'
    }
    return 'Sign in to bookmark'
  }

  return (
    <Button
      variant='outline'
      className={cn(active && 'border-primary/40 bg-tonal text-tonal-foreground')}
      disabled={!isLoaded}
      onClick={handleToggle}
      aria-pressed={active}
      aria-label={getAriaLabel()}
      title={getTooltip()}
    >
      <BookmarkIcon
        className={cn(
          'transition-transform duration-200',
          active && 'fill-current',
          isAnimating && 'scale-125'
        )}
      />
      {active ? 'Saved' : 'Bookmark'}
    </Button>
  )
}

export default BookmarkButton

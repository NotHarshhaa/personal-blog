'use client'

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  LayersIcon
} from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { Frame } from '@/components/frame'
import { IconTile } from '@/components/section'
import { Button } from '@/components/ui'
import { cn } from '@/utils'

type SeriesPostItem = {
  id: string
  title: string
  seriesOrder: number
}

type SeriesNavigatorProps = {
  series: {
    id: string
    title: string
    slug: string
    description?: string | null
    posts: SeriesPostItem[]
  }
  currentPostId: string
  currentOrder: number
}

export const SeriesNavigator = ({ series, currentPostId, currentOrder }: SeriesNavigatorProps) => {
  const [isOpen, setIsOpen] = useState(false)

  const sortedPosts = [...series.posts].sort((a, b) => a.seriesOrder - b.seriesOrder)
  const currentIndex = sortedPosts.findIndex((p) => p.id === currentPostId)
  const prevPost = currentIndex > 0 ? sortedPosts[currentIndex - 1] : null
  const nextPost =
    currentIndex >= 0 && currentIndex < sortedPosts.length - 1
      ? sortedPosts[currentIndex + 1]
      : null

  const total = sortedPosts.length

  return (
    <Frame as='section' aria-label={`Series: ${series.title}`}>
      <div className='flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5'>
        <div className='flex min-w-0 items-center gap-3'>
          <IconTile icon={LayersIcon} />
          <div className='min-w-0'>
            <p className='text-muted-foreground text-sm'>
              Part {currentOrder} of {total}
            </p>
            <h2 className='text-lg leading-snug font-semibold'>{series.title}</h2>
          </div>
        </div>
        <Button
          variant='outline'
          size='sm'
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
        >
          All parts
          <ChevronDownIcon className={cn('transition-transform', isOpen && 'rotate-180')} />
        </Button>
      </div>

      {isOpen && (
        <ol className='border-border divide-border divide-y border-t'>
          {sortedPosts.map((post, idx) => {
            const isCurrent = post.id === currentPostId

            return (
              <li key={post.id}>
                <Link
                  href={`/posts/${post.id}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={cn(
                    'hover:bg-muted flex items-center gap-3 px-4 py-3 transition-colors sm:px-5',
                    isCurrent && 'bg-tonal text-tonal-foreground font-medium'
                  )}
                >
                  <span className='text-muted-foreground w-5 shrink-0 text-sm tabular-nums'>
                    {idx + 1}
                  </span>
                  <span className='min-w-0 flex-1'>{post.title}</span>
                  {isCurrent && <span className='shrink-0 text-sm'>You are here</span>}
                  {!isCurrent && idx < currentIndex && (
                    <CheckCircle2Icon aria-hidden className='text-primary size-4 shrink-0' />
                  )}
                </Link>
              </li>
            )
          })}
        </ol>
      )}

      {(prevPost ?? nextPost) && (
        <div className='border-border grid gap-x-4 border-t p-2 sm:grid-cols-2'>
          {prevPost ? (
            <Link
              href={`/posts/${prevPost.id}`}
              className='hover:bg-muted flex min-w-0 items-center gap-3 rounded-xl p-3 transition-colors'
            >
              <ArrowLeftIcon aria-hidden className='text-muted-foreground size-4 shrink-0' />
              <span className='min-w-0'>
                <span className='text-muted-foreground block text-sm'>Previous</span>
                <span className='block truncate font-medium'>{prevPost.title}</span>
              </span>
            </Link>
          ) : (
            <span className='max-sm:hidden' />
          )}
          {nextPost && (
            <Link
              href={`/posts/${nextPost.id}`}
              className='hover:bg-muted flex min-w-0 items-center justify-end gap-3 rounded-xl p-3 text-right transition-colors'
            >
              <span className='min-w-0'>
                <span className='text-muted-foreground block text-sm'>Next</span>
                <span className='block truncate font-medium'>{nextPost.title}</span>
              </span>
              <ArrowRightIcon aria-hidden className='text-muted-foreground size-4 shrink-0' />
            </Link>
          )}
        </div>
      )}
    </Frame>
  )
}

export default SeriesNavigator

'use client'

import { XIcon } from 'lucide-react'
import Link from 'next/link'

import ReadingMeter from '@/components/reading-meter'
import { iconButtonClass, Section } from '@/components/section'
import { useReadingHistory } from '@/hooks/use-reading-history'
import { isInProgress, removeFromReadingHistory } from '@/lib/reading-history'
import { cn } from '@/utils'

type ContinueReadingListProps = {
  posts: Array<{ id: string; title: string; minutes: number }>
}

const MAX_ITEMS = 3

const ContinueReadingList = ({ posts }: ContinueReadingListProps) => {
  const history = useReadingHistory()

  const started = posts
    .flatMap((post) => {
      const entry = history[post.id]
      return entry && isInProgress(entry) ? [{ ...post, ...entry }] : []
    })
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, MAX_ITEMS)

  if (started.length === 0) return null

  return (
    <Section id='continue-reading' title='Continue reading'>
      <ul className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
        {started.map((post) => (
          <li
            key={post.id}
            className='bg-card hover:bg-muted relative flex flex-col rounded-2xl p-5 transition-colors'
          >
            <div className='flex items-start gap-2'>
              <h3 className='line-clamp-2 min-w-0 flex-1 text-lg leading-snug font-semibold'>
                <Link
                  href={`/posts/${post.id}`}
                  className='focus-visible:after:outline-primary after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2'
                >
                  {post.title}
                </Link>
              </h3>
              <button
                type='button'
                onClick={() => removeFromReadingHistory(post.id)}
                className={cn(iconButtonClass, 'z-10 -mt-2.5 -mr-2.5')}
                aria-label={`Remove ${post.title} from this list`}
                title='Remove from this list'
              >
                <XIcon className='size-4' />
              </button>
            </div>
            <div className='mt-auto flex items-center gap-3 pt-4'>
              <ReadingMeter progress={post.progress} className='h-1.5 flex-1 rounded-full' />
              <span className='text-muted-foreground shrink-0 text-sm'>
                {Math.max(1, Math.ceil(post.minutes * (1 - post.progress)))} min left
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export default ContinueReadingList

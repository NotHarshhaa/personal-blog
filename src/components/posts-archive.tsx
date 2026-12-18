'use client'

import type { PostCardProps } from '@/components/post-card'

import { CircleCheckIcon } from 'lucide-react'
import Link from 'next/link'

import TopicIcon from '@/components/topic-icon'
import { useReadingHistory } from '@/hooks/use-reading-history'
import { isFinished } from '@/lib/reading-history'
import { getTopic, TOPIC_LABELS } from '@/lib/topics'
import { formatPostDate } from '@/utils/format-post-date'
import { getReadingMinutes } from '@/utils/get-reading-minutes'

type PostsArchiveProps = {
  posts: Array<PostCardProps['post']>
  /** Only makes sense while the posts are sorted by date */
  groupByYear: boolean
}

/** Compact, scannable list of articles. */
const PostsArchive = ({ posts, groupByYear }: PostsArchiveProps) => {
  const history = useReadingHistory()

  const groups: Array<{ year: string | null; posts: typeof posts }> = []
  for (const post of posts) {
    const year = groupByYear ? formatPostDate(post.createdAt, { format: 'YYYY' }) : null
    const last = groups.at(-1)
    if (last?.year === year) last.posts.push(post)
    else groups.push({ year, posts: [post] })
  }

  return (
    <div className='mt-6 space-y-10'>
      {groups.map((group) => (
        <section key={group.year ?? 'all'} aria-label={group.year ?? 'Articles'}>
          {group.year && (
            <h2 className='mb-3 flex items-baseline gap-3 px-2 text-2xl font-semibold'>
              {group.year}
              <span className='text-muted-foreground font-sans text-base font-normal tracking-normal'>
                {group.posts.length} {group.posts.length === 1 ? 'article' : 'articles'}
              </span>
            </h2>
          )}
          <ul className='group-list'>
            {group.posts.map((post) => {
              const topic = getTopic(post)
              return (
                <li key={post.id}>
                  <Link
                    href={`/posts/${post.id}`}
                    className='state-layer flex items-center gap-4 px-4 py-4 sm:px-5'
                  >
                    <TopicIcon topic={topic} />
                    <span className='min-w-0 flex-1'>
                      <span className='block text-lg leading-snug font-medium'>{post.title}</span>
                      <span className='text-muted-foreground mt-1 flex flex-wrap gap-x-3 text-sm'>
                        <time dateTime={post.createdAt.toISOString()}>
                          {formatPostDate(post.createdAt, { relative: true })}
                        </time>
                        <span>{TOPIC_LABELS[topic]}</span>
                        <span>{getReadingMinutes(post.wordCount)} min read</span>
                        <span className='max-sm:hidden'>{post.views.toLocaleString()} views</span>
                      </span>
                    </span>
                    {isFinished(history[post.id]) && (
                      <span className='text-primary inline-flex shrink-0 items-center gap-1.5 text-sm font-medium'>
                        <CircleCheckIcon aria-hidden className='size-4' />
                        <span className='max-sm:sr-only'>Read</span>
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

export default PostsArchive

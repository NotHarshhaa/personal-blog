import { ArrowRightIcon } from 'lucide-react'
import Link from 'next/link'

import TopicIcon from '@/components/topic-icon'
import { getTopic, TOPIC_LABELS } from '@/lib/topics'
import { getPosts } from '@/queries/get-posts'
import { formatPostDate } from '@/utils/format-post-date'
import { getReadingMinutes } from '@/utils/get-reading-minutes'

/** The newest article, shown beside the title on the home page. */
const LatestPost = async () => {
  const { posts } = await getPosts()
  const post = posts[0]
  if (!post) return null

  const topic = getTopic(post)

  return (
    <Link
      href={`/posts/${post.id}`}
      className='group bg-card flex flex-col overflow-hidden rounded-3xl'
    >
      {post.banner && (
        // eslint-disable-next-line @next/next/no-img-element -- supports arbitrary external URLs and local paths
        <img src={post.banner} alt='' className='h-auto max-h-72 w-full object-cover' />
      )}
      <span className='state-layer flex flex-1 flex-col p-5 sm:p-6'>
        <span className='flex items-center gap-3 text-sm'>
          {!post.banner && <TopicIcon topic={topic} />}
          <span>
            <span className='text-primary block font-medium'>Latest article</span>
            <span className='text-muted-foreground block'>
              {TOPIC_LABELS[topic]} ·{' '}
              <time dateTime={post.createdAt.toISOString()}>
                {formatPostDate(post.createdAt, { relative: true })}
              </time>{' '}
              · {getReadingMinutes(post.wordCount)} min read
            </span>
          </span>
        </span>
        <span className='font-heading mt-3 line-clamp-3 text-xl leading-snug font-semibold text-balance sm:text-2xl'>
          {post.title}
        </span>
        <span className='text-primary mt-4 inline-flex items-center gap-1.5 font-medium'>
          Read article
          <ArrowRightIcon
            aria-hidden
            className='size-4 transition-transform group-hover:translate-x-1'
          />
        </span>
      </span>
    </Link>
  )
}

export default LatestPost

import Link from 'next/link'

import { getTrendingPosts } from '@/queries/get-trending-posts'
import { formatPostDate } from '@/utils/format-post-date'

const TrendingPosts = async () => {
  const { posts } = await getTrendingPosts(5)

  if (posts.length === 0) return null

  return (
    <section aria-labelledby='trending-title'>
      <h2 id='trending-title' className='mb-4 text-2xl font-semibold'>
        Trending
      </h2>
      <ol className='divide-border border-border divide-y border-y'>
        {posts.map((post, index) => (
          <li key={post.id}>
            <Link href={`/posts/${post.id}`} className='group flex gap-4 py-4'>
              <span
                aria-hidden
                className='font-heading text-primary w-6 shrink-0 text-3xl leading-none font-semibold tabular-nums'
              >
                {index + 1}
              </span>
              <span className='min-w-0'>
                <span className='group-hover:text-primary line-clamp-3 text-lg leading-snug font-medium'>
                  {post.title}
                </span>
                <span className='text-muted-foreground mt-1.5 block text-sm'>
                  {post.views.toLocaleString()} views · {post.likeCount.toLocaleString()} likes
                </span>
                <time
                  dateTime={post.createdAt.toISOString()}
                  className='text-muted-foreground block text-sm'
                >
                  {formatPostDate(post.createdAt, { relative: true })}
                </time>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default TrendingPosts

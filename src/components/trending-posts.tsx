import Link from 'next/link'

import { Frame } from '@/components/frame'
import { getTrendingPosts } from '@/queries/get-trending-posts'
import { formatPostDate } from '@/utils/format-post-date'

const TrendingPosts = async () => {
  const { posts } = await getTrendingPosts(5)

  if (posts.length === 0) return null

  return (
    <section aria-labelledby='trending-title'>
      <h2 id='trending-title' className='mb-4 text-xl font-semibold'>
        Trending
      </h2>
      <Frame className='overflow-hidden'>
        <ol className='divide-border divide-y'>
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                href={`/posts/${post.id}`}
                className='hover:bg-muted block px-4 py-3.5 transition-colors focus-visible:-outline-offset-2'
              >
                <span className='line-clamp-3 leading-snug font-medium'>{post.title}</span>
                <span className='text-muted-foreground mt-1.5 block text-sm'>
                  {post.views.toLocaleString()} views · {post.likeCount.toLocaleString()} likes
                </span>
                <time
                  dateTime={post.createdAt.toISOString()}
                  className='text-muted-foreground block text-sm'
                >
                  {formatPostDate(post.createdAt, { relative: true })}
                </time>
              </Link>
            </li>
          ))}
        </ol>
      </Frame>
    </section>
  )
}

export default TrendingPosts

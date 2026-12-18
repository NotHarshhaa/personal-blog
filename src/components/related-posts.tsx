import { EyeIcon, HeartIcon } from 'lucide-react'
import Link from 'next/link'

import { Section, tagClass } from '@/components/section'
import { getTopic } from '@/lib/topics'
import { getPosts } from '@/queries/get-posts'
import { formatPostDate } from '@/utils/format-post-date'
import { getReadingMinutes } from '@/utils/get-reading-minutes'

type RelatedPostsProps = {
  currentPostId: string
  currentPostTitle: string
  currentPostTags: string[]
}

const RelatedPosts = async ({
  currentPostId,
  currentPostTitle,
  currentPostTags
}: RelatedPostsProps) => {
  const { posts } = await getPosts()
  const currentTopic = getTopic({ title: currentPostTitle, tags: currentPostTags })

  const candidates = posts
    .filter((post) => post.id !== currentPostId)
    .map((post) => {
      const sharedTags = post.tags.filter((tag) =>
        currentPostTags.some(
          (currentTag) => currentTag.trim().toLowerCase() === tag.trim().toLowerCase()
        )
      )

      return {
        post: {
          ...post,
          createdAt: new Date(post.createdAt)
        },
        sharedTags,
        // Not every article has tags, so the topic counts as well
        score: sharedTags.length * 2 + (getTopic(post) === currentTopic ? 1 : 0)
      }
    })

  const relevant = candidates.filter((item) => item.score > 0)
  const relatedPosts = (relevant.length > 0 ? relevant : candidates)
    .sort((a, b) => b.score - a.score || b.post.createdAt.getTime() - a.post.createdAt.getTime())
    .slice(0, 3)

  if (relatedPosts.length === 0) return null

  return (
    <Section id='related' title='Related articles'>
      <ul className='grid gap-4 md:grid-cols-3'>
        {relatedPosts.map(({ post, sharedTags }) => (
          <li key={post.id}>
            <Link
              href={`/posts/${post.id}`}
              className='bg-card hover:bg-muted flex h-full flex-col rounded-2xl p-5 transition-colors'
            >
              <h3 className='line-clamp-3 text-lg leading-snug font-semibold'>{post.title}</h3>
              {post.description && (
                <p className='text-muted-foreground mt-2 line-clamp-3'>{post.description}</p>
              )}
              {sharedTags.length > 0 && (
                <span className='mt-4 flex flex-wrap gap-1.5'>
                  {sharedTags.slice(0, 3).map((tag) => (
                    <span key={tag} className={tagClass}>
                      {tag}
                    </span>
                  ))}
                </span>
              )}
              <span className='text-muted-foreground mt-auto flex flex-wrap items-center gap-x-3 pt-4 text-sm'>
                <span>{post.user.name}</span>
                <time dateTime={post.createdAt.toISOString()}>
                  {formatPostDate(post.createdAt, { relative: true })}
                </time>
                <span>{getReadingMinutes(post.wordCount)} min read</span>
                <span className='inline-flex items-center gap-1.5 tabular-nums'>
                  <EyeIcon aria-hidden className='size-4' />
                  {post.views.toLocaleString()}
                  <span className='sr-only'>views</span>
                </span>
                <span className='inline-flex items-center gap-1.5 tabular-nums'>
                  <HeartIcon aria-hidden className='size-4' />
                  {post.likeCount.toLocaleString()}
                  <span className='sr-only'>likes</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export default RelatedPosts

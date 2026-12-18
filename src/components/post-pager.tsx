import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import Link from 'next/link'

import { getPosts } from '@/queries/get-posts'
import { cn } from '@/utils'

type PagerLinkProps = {
  post: { id: string; title: string }
  direction: 'older' | 'newer'
}

const PagerLink = ({ post, direction }: PagerLinkProps) => {
  const isNewer = direction === 'newer'
  const Icon = isNewer ? ArrowRightIcon : ArrowLeftIcon

  return (
    <Link
      href={`/posts/${post.id}`}
      className={cn(
        'bg-card hover:bg-muted flex items-center gap-4 rounded-2xl p-5 transition-colors',
        isNewer && 'flex-row-reverse sm:col-start-2 sm:text-right'
      )}
    >
      <Icon aria-hidden className='text-primary size-5 shrink-0' />
      <span className='min-w-0 flex-1'>
        <span className='text-muted-foreground block text-sm'>
          {isNewer ? 'Newer article' : 'Older article'}
        </span>
        <span className='mt-0.5 line-clamp-2 leading-snug font-medium'>{post.title}</span>
      </span>
    </Link>
  )
}

/** Links to the articles published just before and after this one. */
const PostPager = async ({ currentPostId }: { currentPostId: string }) => {
  const { posts } = await getPosts()
  const index = posts.findIndex((post) => post.id === currentPostId)
  if (index === -1) return null

  const newer = posts[index - 1]
  const older = posts[index + 1]
  if (!newer && !older) return null

  return (
    <nav aria-label='More articles' className='grid gap-4 sm:grid-cols-2'>
      {older && <PagerLink post={older} direction='older' />}
      {newer && <PagerLink post={newer} direction='newer' />}
    </nav>
  )
}

export default PostPager

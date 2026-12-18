'use client'

import type { Like, Post, User } from '@/db/schema'

import { CircleCheckIcon, EyeIcon, FlameIcon, HeartIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { memo } from 'react'

import ReadingMeter from '@/components/reading-meter'
import { tagClass } from '@/components/section'
import TopicIcon from '@/components/topic-icon'
import { Badge } from '@/components/ui/badge'
import { useReadingHistory } from '@/hooks/use-reading-history'
import { isFinished, isInProgress } from '@/lib/reading-history'
import { getTopic, TOPIC_LABELS } from '@/lib/topics'
import { cn } from '@/utils'
import { formatPostDate } from '@/utils/format-post-date'
import { getReadingMinutes } from '@/utils/get-reading-minutes'

import Controls from './controls'
import UserAvatar from './user-avatar'

export type PostCardProps = {
  post: Pick<Post, 'id' | 'title' | 'description' | 'published' | 'createdAt' | 'views'> & {
    banner?: string | null
    tags?: string[]
    likes: Array<Pick<Like, 'id'> & { userId?: string }>
    likeCount: number
    wordCount: number
  } & {
    user: Pick<User, 'name' | 'image' | 'id'>
  }
  user: User | null
  showAuthor?: boolean
  activeTag?: string | null
  onTagClick?: (tag: string) => void
  featured?: boolean
  /** Let a featured card fill a three-column row, with the banner beside the text */
  wide?: boolean
}

type PostTagsProps = {
  tags: string[]
  activeTag?: string | null
  onSelect: (tag: string) => void
}

const PostTags = ({ tags, activeTag, onSelect }: PostTagsProps) => (
  <div className='mt-4 mb-5 flex flex-wrap gap-1.5'>
    {tags.map((tag) => {
      const isSelected = activeTag?.toLowerCase().trim() === tag.toLowerCase().trim()

      return (
        <button
          key={tag}
          type='button'
          onClick={() => onSelect(tag)}
          className={cn(
            tagClass,
            'relative z-10 cursor-pointer transition-colors',
            isSelected
              ? 'bg-primary text-primary-foreground'
              : 'hover:bg-primary/10 hover:text-primary'
          )}
          aria-pressed={isSelected}
          aria-label={`Filter by topic: ${tag}`}
        >
          {tag}
        </button>
      )
    })}
  </div>
)

type PostNumbersProps = {
  views: number
  likeCount: number
  readTime: string
  isPopular: boolean
  isUserLiked: boolean
}

const PostNumbers = ({ views, likeCount, readTime, isPopular, isUserLiked }: PostNumbersProps) => {
  const ViewsIcon = isPopular ? FlameIcon : EyeIcon

  return (
    <p className='flex items-center gap-4'>
      <span
        className='inline-flex items-center gap-1.5 tabular-nums'
        title={`${views.toLocaleString()} views${isPopular ? ', popular' : ''}`}
      >
        <ViewsIcon className={cn('size-4', isPopular && 'text-warning')} aria-hidden />
        {views.toLocaleString()}
        <span className='sr-only'>views</span>
      </span>
      <span
        className={cn(
          'inline-flex items-center gap-1.5 tabular-nums',
          isUserLiked && 'text-destructive'
        )}
        title={`${likeCount.toLocaleString()} likes${isUserLiked ? ', including yours' : ''}`}
      >
        <HeartIcon className={cn('size-4', isUserLiked && 'fill-current')} aria-hidden />
        {likeCount.toLocaleString()}
        <span className='sr-only'>likes</span>
      </span>
      <span>{readTime}</span>
    </p>
  )
}

type PostBannerProps = {
  src: string
  featured: boolean
  wide: boolean
}

const PostBanner = ({ src, featured, wide }: PostBannerProps) => (
  <div
    className={cn(
      'aspect-video overflow-hidden',
      featured && 'sm:aspect-auto',
      wide && 'lg:flex lg:items-center'
    )}
  >
    {/* eslint-disable-next-line @next/next/no-img-element -- supports arbitrary external URLs and local paths */}
    <img
      src={src}
      alt=''
      className={cn('size-full object-cover', featured && 'sm:h-auto sm:max-h-96')}
      loading='lazy'
    />
  </div>
)

const PostCard = memo((props: PostCardProps) => {
  const {
    post,
    user,
    showAuthor = true,
    activeTag,
    featured = false,
    wide = false,
    onTagClick
  } = props
  const {
    id,
    title,
    description,
    banner,
    published,
    createdAt,
    likeCount,
    views,
    user: author
  } = post
  const router = useRouter()
  const reading = useReadingHistory()[id]

  const href = `/${published ? 'posts' : 'editor'}/${id}`
  const readTime = `${getReadingMinutes(post.wordCount)} min read`
  const topic = getTopic(post)
  const isNew = published && Date.now() - createdAt.getTime() < 7 * 24 * 60 * 60 * 1000
  const isPopular = published && (views >= 1000 || likeCount >= 30)
  const isUserLiked = Boolean(
    user?.id &&
    post.likes.some((like) => ('userId' in like && like.userId === user.id) || like.id === user.id)
  )

  const handleTagSelect = (tag: string) => {
    if (onTagClick) {
      onTagClick(tag)
    } else {
      router.push(`/posts?tag=${encodeURIComponent(tag)}`)
    }
  }

  return (
    <article
      className={cn(
        'bg-card hover:bg-muted relative flex min-w-0 flex-col overflow-hidden rounded-2xl transition-colors',
        featured && 'sm:col-span-2',
        wide && 'lg:col-span-3',
        wide && banner && 'lg:grid lg:grid-cols-2',
        !published && 'border-input border border-dashed'
      )}
    >
      {banner && <PostBanner src={banner} featured={featured} wide={wide} />}

      <div className={cn('flex flex-1 flex-col p-5', featured && 'sm:p-6')}>
        <div className='mb-4 flex flex-wrap items-center gap-x-3 gap-y-2'>
          <TopicIcon topic={topic} />
          <p className='min-w-0 flex-1 text-sm leading-snug'>
            <span className='block font-medium'>{TOPIC_LABELS[topic]}</span>
            <time dateTime={createdAt.toISOString()} className='text-muted-foreground block'>
              {formatPostDate(createdAt, { relative: true })}
            </time>
          </p>
          {featured && <Badge>Latest</Badge>}
          {isNew && (
            <Badge variant='secondary' aria-label='Published within the last week'>
              New
            </Badge>
          )}
          {!published && <Badge variant='warning'>Draft</Badge>}
          {isFinished(reading) && (
            <span className='text-primary inline-flex items-center gap-1.5 text-sm font-medium'>
              <CircleCheckIcon aria-hidden className='size-4' />
              Read
            </span>
          )}
        </div>

        <h3
          className={cn(
            'leading-snug font-semibold',
            featured ? 'line-clamp-3 text-2xl sm:text-3xl' : 'line-clamp-3 text-xl'
          )}
        >
          {/* The link covers the whole card; tags, author and menu sit above it */}
          <Link
            href={href}
            className='focus-visible:after:outline-primary after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2'
            aria-label={published ? undefined : `Edit draft: ${title}`}
          >
            {title}
          </Link>
        </h3>
        {description && (
          <p
            className={cn('text-muted-foreground mt-2', featured ? 'line-clamp-4' : 'line-clamp-3')}
          >
            {description}
          </p>
        )}

        {post.tags && post.tags.length > 0 && (
          <PostTags tags={post.tags} activeTag={activeTag} onSelect={handleTagSelect} />
        )}

        <div className='text-muted-foreground mt-auto flex items-end justify-between gap-2 pt-4 text-sm'>
          <div className='min-w-0 space-y-1.5'>
            {showAuthor && (
              <Link
                href={`/users/${author.id}`}
                className='text-foreground relative z-10 inline-flex min-w-0 items-center gap-2 font-medium hover:underline'
                aria-label={`View posts by ${author.name}`}
              >
                <UserAvatar
                  width={24}
                  height={24}
                  src={author.image}
                  alt=''
                  userId={author.id}
                  className='size-6 shrink-0'
                />
                <span className='truncate'>{author.name}</span>
              </Link>
            )}
            <PostNumbers
              views={views}
              likeCount={likeCount}
              readTime={readTime}
              isPopular={isPopular}
              isUserLiked={isUserLiked}
            />
          </div>

          <div className='relative z-10 -mr-2 -mb-2 shrink-0'>
            <Controls id={id} user={user} authorId={author.id} postTitle={title} />
          </div>
        </div>
      </div>

      {reading && isInProgress(reading) && (
        <ReadingMeter progress={reading.progress} className='absolute inset-x-0 bottom-0' />
      )}
    </article>
  )
})

PostCard.displayName = 'PostCard'

export default PostCard

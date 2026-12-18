import type { Metadata } from 'next'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import ArticleContent from '@/components/article-content'
import {
  AudioDispatchHero,
  AudioDispatchProvider,
  AudioDispatchTopBar
} from '@/components/audio-dispatch-player'
import BookmarkButton from '@/components/bookmark-button'
import Controls from '@/components/controls'
import { Frame } from '@/components/frame'
import GiscusComments from '@/components/giscus-comments'
import HeadingAnchors from '@/components/heading-anchors'
import NewsletterCard from '@/components/newsletter-card'
import PostPager from '@/components/post-pager'
import PostViews from '@/components/post-views'
import ReaderSettings from '@/components/reader-settings'
import ReadingProgress from '@/components/reading-progress'
import ReadingResume from '@/components/reading-resume'
import RelatedPosts from '@/components/related-posts'
import { RunbookProvider, RunbookVariablesBar } from '@/components/runbook-variables'
import { tagClass, tagLinkClass } from '@/components/section'
import SeriesNavigator from '@/components/series-navigator'
import ShareButtons from '@/components/share-buttons'
import TableOfContents from '@/components/table-of-contents'
import { buttonVariants } from '@/components/ui'
import UserAvatar from '@/components/user-avatar'
import { getCurrentUser } from '@/lib/auth'
import { SITE_TITLE, SITE_URL } from '@/lib/constants'
import { getPostById } from '@/queries/get-post-by-id'
import { getPostMetadataById } from '@/queries/get-post-metadata-by-id'
import { cn } from '@/utils'
import { formatPostDate } from '@/utils/format-post-date'
import { getReadingMinutes } from '@/utils/get-reading-minutes'

import LikeButton from './like-button'

const resolveBannerUrl = (banner: string | null | undefined, fallback: string): string => {
  if (!banner) return fallback
  return banner.startsWith('/') ? `${SITE_URL}${banner}` : banner
}

const getTechnicalDepth = (minutes: number): string => {
  if (minutes <= 3) return 'Quick guide'
  if (minutes <= 5) return 'Tutorial'
  return 'Deep dive'
}

type PostPageProps = {
  params: Promise<{
    id: string
  }>
}

export const generateMetadata = async (props: PostPageProps): Promise<Metadata> => {
  const { id } = await props.params
  const { post } = await getPostMetadataById(id)

  if (!post) return {}

  const ISOPublishedTime = new Date(post.createdAt).toISOString()
  const ISOModifiedTime = new Date(post.updatedAt).toISOString()

  const descriptionQuery = post.description
    ? `&description=${encodeURIComponent(post.description)}`
    : ''
  const tagsQuery =
    post.tags.length > 0 ? `&tags=${encodeURIComponent(post.tags.slice(0, 4).join(','))}` : ''
  const ogImageUrl = resolveBannerUrl(
    post.banner,
    `${SITE_URL}/api/og?title=${encodeURIComponent(post.title)}${descriptionQuery}${tagsQuery}`
  )

  return {
    title: post.title,
    description: post.description ?? undefined,
    openGraph: {
      url: `${SITE_URL}/posts/${id}`,
      type: 'article',
      title: post.title,
      description: post.description ?? undefined,
      publishedTime: ISOPublishedTime,
      modifiedTime: ISOModifiedTime,
      authors: `${SITE_URL}/users/${post.authorId}`,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
          type: 'image/png'
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description ?? undefined,
      images: [ogImageUrl]
    }
  }
}

const PostPage = async (props: PostPageProps) => {
  const { id } = await props.params

  const user = await getCurrentUser()
  const { post } = await getPostById(id)

  if (!post) {
    notFound()
  }

  const {
    title,
    description,
    banner,
    content,
    createdAt,
    updatedAt,
    user: author,
    likes,
    bookmarks,
    likeCount,
    views,
    tags
  } = post
  const dateTime = formatPostDate(createdAt, {
    format: 'YYYY-MM-DD'
  })

  const strippedContent = content ? content.replaceAll(/<[^>]*>?/g, ' ') : ''
  const wordCount = strippedContent.split(/\s+/).filter(Boolean).length
  const minutes = getReadingMinutes(wordCount)
  const technicalDepth = getTechnicalDepth(minutes)

  const bannerImageUrl = resolveBannerUrl(
    banner,
    `${SITE_URL}/api/og?title=${encodeURIComponent(title)}`
  )

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: description,
    image: bannerImageUrl,
    datePublished: createdAt.toISOString(),
    dateModified: updatedAt.toISOString(),
    author: {
      '@type': 'Person',
      name: author.name,
      url: `${SITE_URL}/users/${author.id}`
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_TITLE,
      url: SITE_URL
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/posts/${id}`
    },
    wordCount,
    articleSection: 'Technology',
    keywords: [
      'devops',
      'cloud computing',
      'platform engineering',
      'ai',
      'machine learning',
      'mlops',
      'llmops',
      'genai',
      'ai infrastructure',
      'technology',
      ...tags
    ]
  }

  return (
    <AudioDispatchProvider
      postId={id}
      title={title}
      description={description}
      content={content}
      minutes={minutes}
    >
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <ReadingProgress />
      <AudioDispatchTopBar />
      <ReadingResume postId={id} />
      <HeadingAnchors />

      <article className='mx-auto max-w-3xl lg:max-w-none'>
        <header className='panel rounded-3xl p-5 sm:p-8 lg:px-12 lg:py-10'>
          <Link
            href='/posts'
            className='text-muted-foreground hover:text-foreground inline-flex min-h-9 items-center gap-1.5 text-sm font-medium'
          >
            <ArrowLeft aria-hidden className='size-4' />
            All articles
          </Link>

          <h1 className='mt-3 max-w-5xl text-3xl leading-tight font-semibold sm:text-5xl sm:leading-[1.08] lg:text-6xl'>
            {title}
          </h1>
          {description && (
            <p className='text-muted-foreground mt-5 max-w-3xl text-lg sm:text-xl'>{description}</p>
          )}

          <div className='mt-6 flex items-center justify-between gap-3'>
            <div className='flex min-w-0 items-center gap-3'>
              <Link
                href={`/users/${author.id}`}
                className='shrink-0 rounded-full'
                aria-label={`View posts by ${author.name}`}
              >
                <UserAvatar
                  width={44}
                  height={44}
                  src={author.image}
                  alt=''
                  userId={author.id}
                  className='size-11'
                />
              </Link>
              <div className='min-w-0'>
                <Link href={`/users/${author.id}`} className='font-medium hover:underline'>
                  {author.name}
                </Link>
                <div className='text-muted-foreground flex flex-wrap items-center gap-x-3 text-sm'>
                  <time dateTime={dateTime}>{formatPostDate(createdAt, { relative: true })}</time>
                  <span>{minutes} min read</span>
                  <PostViews postId={id} initialViews={views} />
                </div>
              </div>
            </div>
            <div className='flex shrink-0 items-center'>
              <ReaderSettings />
              <Controls id={id} user={user} authorId={author.id} postTitle={title} />
            </div>
          </div>

          <ul className='mt-5 flex flex-wrap gap-1.5' aria-label='Article topics'>
            <li>
              <span className={cn(tagClass, 'bg-tonal text-tonal-foreground')}>
                {technicalDepth}
              </span>
            </li>
            {tags.map((tag) => (
              <li key={tag}>
                <Link href={`/posts?tag=${encodeURIComponent(tag)}`} className={tagLinkClass}>
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        </header>

        {banner && (
          <div className='border-border bg-card mt-8 overflow-hidden rounded-2xl border lg:max-w-[min(48rem,calc(100%-18rem))]'>
            {/* eslint-disable-next-line @next/next/no-img-element -- supports arbitrary external URLs and local paths */}
            <img
              src={banner}
              alt={title}
              className='block h-auto max-h-[420px] w-full object-contain'
            />
          </div>
        )}

        <div className='mt-8 space-y-4 empty:hidden lg:max-w-[min(48rem,calc(100%-18rem))]'>
          {/* Read-aloud player, only for long articles */}
          <AudioDispatchHero />
          {post.series && (
            <SeriesNavigator
              series={post.series}
              currentPostId={id}
              currentOrder={post.seriesOrder}
            />
          )}
        </div>

        <RunbookProvider content={content ?? ''}>
          <div className='mt-8 lg:grid lg:grid-cols-[minmax(0,48rem)_15rem] lg:items-start lg:justify-between lg:gap-12'>
            <div className='min-w-0'>
              <RunbookVariablesBar />
              <div className='article-body prose w-full max-w-none min-w-0'>
                <ArticleContent content={content ?? ''} />
              </div>

              <div className='border-border mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-6'>
                <div className='flex items-center gap-2'>
                  <LikeButton
                    likes={likes}
                    likeCount={likeCount}
                    user={
                      user
                        ? {
                            ...user,
                            createdAt: new Date(user.createdAt),
                            updatedAt: new Date(user.updatedAt)
                          }
                        : null
                    }
                    postId={id}
                  />
                  <BookmarkButton
                    post={{
                      id,
                      title,
                      description,
                      createdAt,
                      tags
                    }}
                    userId={user?.id}
                    initiallyBookmarked={Boolean(
                      user && bookmarks.some((bookmark) => bookmark.userId === user.id)
                    )}
                  />
                </div>
                <ShareButtons title={title} description={description ?? undefined} postId={id} />
              </div>

              <Frame className='mt-6 flex flex-wrap items-center gap-4 p-5'>
                <UserAvatar
                  width={56}
                  height={56}
                  src={author.image}
                  alt=''
                  userId={author.id}
                  className='size-14 shrink-0'
                />
                <div className='min-w-0 flex-1 basis-48'>
                  <p className='text-muted-foreground text-sm'>Written by</p>
                  <p className='text-lg font-semibold'>{author.name}</p>
                  {author.bio && (
                    <p className='text-muted-foreground mt-0.5 line-clamp-3'>{author.bio}</p>
                  )}
                </div>
                <Link
                  href={`/users/${author.id}`}
                  className={buttonVariants({ variant: 'outline' })}
                >
                  View profile
                </Link>
              </Frame>
            </div>
            <TableOfContents content={content ?? ''} minutes={minutes} />
          </div>
        </RunbookProvider>
      </article>

      <div className='mt-14 space-y-12 sm:space-y-14'>
        <PostPager currentPostId={id} />
        <RelatedPosts currentPostId={id} currentPostTitle={title} currentPostTags={tags} />
        <NewsletterCard />
        <GiscusComments postId={id} postTitle={title} />
      </div>
    </AudioDispatchProvider>
  )
}

export default PostPage

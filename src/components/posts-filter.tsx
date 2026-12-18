'use client'

import type { User } from '@/db/schema'

import { LayoutGridIcon, ListIcon, Search, TagIcon, X } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

import { Frame } from '@/components/frame'
import PostCard, { type PostCardProps } from '@/components/post-card'
import PostsArchive from '@/components/posts-archive'
import { pillClass, pillRowClass, tagClass } from '@/components/section'
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui'
import { SITE_TOPICS } from '@/lib/constants'
import { getTopic, normalizeTag, type Topic, TOPIC_LABELS, TOPIC_TAGS } from '@/lib/topics'
import { cn } from '@/utils'

type PostsFilterProps = {
  posts: Array<PostCardProps['post']>
  user: User | null
  layout?: 'rail' | 'full'
}

type SortOption = 'newest' | 'oldest' | 'popular' | 'trending'

type CategoryFilter = 'all' | Topic

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'All topics' },
  ...(['ai', 'devops', 'tools'] as const).map((id) => ({ id, label: TOPIC_LABELS[id] }))
]

const MAX_VISIBLE_TAGS = 12

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'popular', label: 'Most liked' },
  { value: 'trending', label: 'Trending' }
]

const VIEW_OPTIONS = [
  { value: null, label: 'Cards', icon: LayoutGridIcon },
  { value: 'list', label: 'List', icon: ListIcon }
] as const

/** How fast articles drop down the trending order as they get older */
const TRENDING_GRAVITY = 1.2
const DAY_MS = 24 * 60 * 60 * 1000

const getTrendingScore = (post: PostCardProps['post']) => {
  const ageDays = Math.max(0, Date.now() - post.createdAt.getTime()) / DAY_MS
  return (post.likeCount * 10 + post.views) / Math.pow(ageDays + 2, TRENDING_GRAVITY)
}

const SEARCH_DEBOUNCE_MS = 250

const isSortOption = (value: string | null): value is SortOption =>
  SORT_OPTIONS.some((option) => option.value === value)

const isCategory = (value: string | null): value is CategoryFilter =>
  CATEGORY_TABS.some((tab) => tab.id === value)

const matchesSearch = (post: PostCardProps['post'], words: string[]) => {
  const text = [post.title, post.description ?? '', ...(post.tags ?? [])].join(' ').toLowerCase()
  return words.every((word) => text.includes(word))
}

/** Four rows of two, about level with the sidebar */
const HOME_POST_COUNT = 8

export const PostsFilter = ({ posts, user, layout = 'full' }: PostsFilterProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  // Filters live in the URL, so they survive a reload and can be shared
  const selectedTag = searchParams.get('tag')
  const sortParam = searchParams.get('sort')
  const sortBy = isSortOption(sortParam) ? sortParam : 'newest'
  const topicParam = searchParams.get('topic')
  const activeCategory = isCategory(topicParam) ? topicParam : 'all'
  const isListView = layout === 'full' && searchParams.get('view') === 'list'
  const searchParam = searchParams.get('q') ?? ''

  // The field keeps its own value, because the URL is updated after typing stops
  const [searchQuery, setSearchQuery] = useState(searchParam)
  const lastSearchRef = useRef(searchParam)
  const [showAllTags, setShowAllTags] = useState(false)
  const [showAllPosts, setShowAllPosts] = useState(layout === 'full')

  const replaceParams = (changes: Record<string, string | null>) => {
    const params = new URLSearchParams(globalThis.location.search)
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    const query = params.toString()
    globalThis.history.replaceState(null, '', query ? `${pathname}?${query}` : pathname)
  }

  // Follow the URL when something else changed it, such as a link or the back button
  useEffect(() => {
    if (searchParam === lastSearchRef.current) return
    lastSearchRef.current = searchParam
    setSearchQuery(searchParam)
  }, [searchParam])

  useEffect(() => {
    const query = searchQuery.trim()
    if (query === lastSearchRef.current) return

    const timer = setTimeout(() => {
      lastSearchRef.current = query
      replaceParams({ q: query })
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only typing should start the timer
  }, [searchQuery])

  const handleSelectTag = (tag: string | null) => {
    const params = new URLSearchParams(globalThis.location.search)
    if (tag) params.set('tag', tag)
    else params.delete('tag')
    const query = params.toString()
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  const handleClearAllFilters = () => {
    lastSearchRef.current = ''
    setSearchQuery('')
    replaceParams({ tag: null, topic: null, q: null })
  }

  // Count posts per tag for visual tag counts
  const tagCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const tag of posts.flatMap((post) => post.tags ?? [])) {
      const key = normalizeTag(tag)
      map.set(key, (map.get(key) ?? 0) + 1)
    }
    return map
  }, [posts])

  // Tags in use: the site's main topics first, then the most used.
  // Tags that differ only in case are one tag.
  const allTags = useMemo(() => {
    const used = new Map<string, string>()
    for (const tag of [...SITE_TOPICS, ...posts.flatMap((post) => post.tags ?? [])]) {
      const key = normalizeTag(tag)
      if (tagCounts.has(key) && !used.has(key)) used.set(key, tag)
    }

    const mainKeys = new Set(SITE_TOPICS.map((topic) => normalizeTag(topic)))
    const rank = (key: string) =>
      mainKeys.has(key) ? Number.POSITIVE_INFINITY : (tagCounts.get(key) ?? 0)
    return [...used]
      .sort(([a], [b]) => (rank(a) === rank(b) ? 0 : rank(b) - rank(a)))
      .map(([, tag]) => tag)
  }, [posts, tagCounts])

  // Filter tags based on selected category tab
  const visibleTags = useMemo(() => {
    if (activeCategory === 'all') return allTags

    return allTags.filter((tag) => TOPIC_TAGS[activeCategory].has(normalizeTag(tag)))
  }, [allTags, activeCategory])

  // Filter posts by selected tag & search query
  const filteredPosts = useMemo(() => {
    let result = posts

    if (activeCategory !== 'all') {
      const topics = TOPIC_TAGS[activeCategory]
      result = result.filter(
        (post) =>
          // The topic on the card, which articles without tags have as well
          getTopic(post) === activeCategory ||
          post.tags?.some((tag) => topics.has(normalizeTag(tag)))
      )
    }

    if (selectedTag) {
      const lowerTag = selectedTag.toLowerCase().trim()
      result = result.filter(
        (post) => post.tags?.some((tag) => tag.toLowerCase().trim() === lowerTag) ?? false
      )
    }

    const words = searchQuery.toLowerCase().split(/\s+/).filter(Boolean)
    if (words.length > 0) result = result.filter((post) => matchesSearch(post, words))

    return result
  }, [posts, activeCategory, selectedTag, searchQuery])

  // Sort filtered posts
  const sortedPosts = useMemo(() => {
    const sorted = [...filteredPosts]

    switch (sortBy) {
      case 'newest': {
        return sorted.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      }
      case 'oldest': {
        return sorted.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      }
      case 'popular': {
        return sorted.sort((a, b) => {
          const diff = b.likeCount - a.likeCount
          return diff === 0 ? b.views - a.views : diff
        })
      }
      case 'trending': {
        return sorted.sort((a, b) => getTrendingScore(b) - getTrendingScore(a))
      }
      default: {
        return sorted
      }
    }
  }, [filteredPosts, sortBy])

  const hasActiveFilter =
    Boolean(selectedTag) || searchQuery.trim() !== '' || activeCategory !== 'all'
  const showFeaturedLead =
    layout === 'full' && !hasActiveFilter && sortBy === 'newest' && sortedPosts.length > 2

  // The home page starts with a short list; filtering always shows every match
  const isCollapsed = !showAllPosts && !hasActiveFilter && sortedPosts.length > HOME_POST_COUNT
  // The newest article is already in the home page's header
  const firstPost = sortBy === 'newest' ? 1 : 0
  const postsToShow = isCollapsed
    ? sortedPosts.slice(firstPost, firstPost + HOME_POST_COUNT)
    : sortedPosts
  const hasManyAuthors = new Set(posts.map((post) => post.user.id)).size > 1

  const getTitle = () => {
    if (selectedTag) return `Articles on ${selectedTag}`
    if (searchQuery) return `Results for "${searchQuery}"`
    return 'Articles'
  }

  const getEmptyMessage = () => {
    if (selectedTag) {
      const matchSuffix = searchQuery ? ` matching "${searchQuery}"` : ''
      return `No posts found for ${selectedTag}${matchSuffix}.`
    }
    if (searchQuery) return `No posts matched "${searchQuery}".`
    return 'No posts in this category yet.'
  }

  // Keep an active tag visible even when the list is collapsed
  const tagsToShow = showAllTags
    ? visibleTags
    : visibleTags.filter(
        (tag, index) =>
          index < MAX_VISIBLE_TAGS ||
          (selectedTag && normalizeTag(tag) === normalizeTag(selectedTag))
      )
  const canExpandTags = visibleTags.length > MAX_VISIBLE_TAGS
  const Title = layout === 'full' ? 'h1' : 'h2'

  return (
    <div className='min-w-0'>
      <div className='flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-2'>
        <div>
          <Title
            className={
              layout === 'full'
                ? 'pt-2 text-4xl leading-[1.05] font-semibold sm:pt-6 sm:text-6xl'
                : 'text-3xl leading-tight font-semibold sm:text-4xl'
            }
          >
            {getTitle()}
          </Title>
          <p className='text-muted-foreground mt-1' aria-live='polite'>
            {sortedPosts.length} {sortedPosts.length === 1 ? 'article' : 'articles'}
            {hasActiveFilter && (
              <>
                {' · '}
                <button
                  type='button'
                  onClick={handleClearAllFilters}
                  className='text-primary cursor-pointer font-medium hover:underline'
                >
                  Clear filters
                </button>
              </>
            )}
          </p>
        </div>
        {layout === 'full' && (
          <div
            role='group'
            aria-label='Layout'
            className='flex gap-0.5 overflow-hidden rounded-full'
          >
            {VIEW_OPTIONS.map(({ value, label, icon: Icon }) => {
              const isActive = isListView === (value === 'list')
              return (
                <button
                  key={label}
                  type='button'
                  onClick={() => replaceParams({ view: value })}
                  aria-label={label}
                  aria-pressed={isActive}
                  title={label}
                  className={cn(
                    'flex h-11 w-14 cursor-pointer items-center justify-center transition-[background-color,border-radius] duration-200 focus-visible:-outline-offset-4',
                    isActive
                      ? 'bg-primary text-primary-foreground rounded-3xl'
                      : 'bg-tonal text-tonal-foreground hover:bg-tonal/70 rounded-md'
                  )}
                >
                  <Icon className='size-5' />
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className='mt-4 flex gap-2'>
        <div className='search-bar min-w-0 flex-1'>
          <span aria-hidden>
            <Search />
          </span>
          <input
            type='text'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder='Search articles'
            aria-label='Search articles'
          />
          {searchQuery && (
            <button type='button' onClick={() => setSearchQuery('')} aria-label='Clear search'>
              <X className='size-5' />
            </button>
          )}
        </div>
        <Select
          value={sortBy}
          onValueChange={(value) =>
            replaceParams({ sort: value === 'newest' ? null : (value as SortOption) })
          }
        >
          <SelectTrigger
            aria-label='Sort articles'
            className='bg-card h-14! shrink-0 rounded-full border-transparent px-5 sm:w-36'
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className={cn(pillRowClass, 'mt-3')} role='group' aria-label='Topic categories'>
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type='button'
            onClick={() => replaceParams({ topic: tab.id === 'all' ? null : tab.id })}
            className={pillClass(activeCategory === tab.id)}
            aria-pressed={activeCategory === tab.id}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className='mt-3 flex flex-wrap gap-1.5' role='group' aria-label='Topics'>
        {tagsToShow.map((topic) => {
          const isSelected = selectedTag ? normalizeTag(selectedTag) === normalizeTag(topic) : false
          const count = tagCounts.get(normalizeTag(topic)) ?? 0

          return (
            <button
              key={topic}
              type='button'
              onClick={() => handleSelectTag(isSelected ? null : topic)}
              className={cn(
                tagClass,
                'inline-flex min-h-8 cursor-pointer items-center gap-1.5 transition-colors',
                isSelected
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-primary/10 hover:text-primary'
              )}
              aria-pressed={isSelected}
              aria-label={`Filter by ${topic} (${count} posts)`}
            >
              {topic}
              {isSelected ? (
                <X className='size-3.5' />
              ) : (
                count > 0 && <span className='text-muted-foreground tabular-nums'>{count}</span>
              )}
            </button>
          )
        })}

        {canExpandTags && (
          <button
            type='button'
            onClick={() => setShowAllTags((v) => !v)}
            className='text-primary min-h-8 cursor-pointer px-2 text-sm font-medium hover:underline'
            aria-expanded={showAllTags}
          >
            {showAllTags ? 'Show fewer' : `${visibleTags.length - MAX_VISIBLE_TAGS} more`}
          </button>
        )}
      </div>

      {sortedPosts.length > 0 && isListView && (
        <PostsArchive
          posts={sortedPosts}
          groupByYear={sortBy === 'newest' || sortBy === 'oldest'}
        />
      )}

      {sortedPosts.length === 0 && (
        <Frame className='mt-6 flex flex-col items-center px-5 py-14 text-center'>
          <span className='bg-tonal text-tonal-foreground mb-4 flex size-14 items-center justify-center rounded-2xl'>
            <TagIcon className='size-6' />
          </span>
          <p className='text-lg font-semibold'>No articles match your filters</p>
          <p className='text-muted-foreground mt-1 max-w-sm'>{getEmptyMessage()}</p>
          <div className='mt-5 flex flex-wrap items-center justify-center gap-2'>
            <Button onClick={handleClearAllFilters}>View all articles</Button>
            {['DevOps', 'AI / ML', 'Kubernetes'].map((tag) => (
              <Button key={tag} variant='outline' onClick={() => handleSelectTag(tag)}>
                {tag}
              </Button>
            ))}
          </div>
        </Frame>
      )}

      {sortedPosts.length > 0 && !isListView && (
        <div
          className={cn('mt-6 grid gap-4 sm:grid-cols-2', layout === 'full' && 'lg:grid-cols-3')}
        >
          {postsToShow.map((post, index) => (
            <PostCard
              key={post.id}
              post={post}
              user={user}
              showAuthor={hasManyAuthors}
              activeTag={selectedTag}
              onTagClick={handleSelectTag}
              featured={showFeaturedLead && index === 0}
              wide={showFeaturedLead && index === 0}
            />
          ))}
          {isCollapsed && (
            <Button
              variant='outline'
              size='lg'
              className='sm:col-span-2'
              onClick={() => setShowAllPosts(true)}
            >
              Show all {sortedPosts.length} articles
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

export default PostsFilter

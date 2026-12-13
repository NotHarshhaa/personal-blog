'use client'

import type { User } from '@/db/schema'

import { Search, TagIcon, X } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

import { Frame } from '@/components/frame'
import PostCard, { type PostCardProps } from '@/components/post-card'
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
import { cn } from '@/utils'

type PostsFilterProps = {
  posts: Array<PostCardProps['post']>
  user: User | null
  layout?: 'rail' | 'full'
}

type SortOption = 'newest' | 'oldest' | 'popular' | 'trending'

type CategoryFilter = 'all' | 'devops' | 'ai' | 'tools'

const CATEGORY_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'all', label: 'All topics' },
  { id: 'devops', label: 'DevOps & Cloud' },
  { id: 'ai', label: 'AI & LLMOps' },
  { id: 'tools', label: 'Tools & infra' }
]

const MAX_VISIBLE_TAGS = 12

const AI_TOPICS = new Set([
  'ai / ml',
  'ai infrastructure',
  'llmops',
  'mlops',
  'genai',
  'productivity'
])

const DEVOPS_TOPICS = new Set(['devops', 'cloud', 'platform engineering', 'ci/cd', 'automation'])

const TOOL_TOPICS = new Set([
  'kubernetes',
  'aws',
  'azure',
  'docker',
  'terraform',
  'linux',
  'python',
  'bash',
  'github actions',
  'infrastructure',
  'learning'
])

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'popular', label: 'Most liked' },
  { value: 'trending', label: 'Trending' }
]

/** Lead article plus three rows of two, about level with the sidebar */
const HOME_POST_COUNT = 7

const normalize = (tag: string) => tag.toLowerCase().trim()

const CATEGORY_TOPICS: Record<Exclude<CategoryFilter, 'all'>, Set<string>> = {
  devops: DEVOPS_TOPICS,
  ai: AI_TOPICS,
  tools: TOOL_TOPICS
}

export const PostsFilter = ({ posts, user, layout = 'full' }: PostsFilterProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const tagParam = searchParams.get('tag')

  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [selectedTag, setSelectedTag] = useState<string | null>(tagParam)
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showAllTags, setShowAllTags] = useState(false)
  const [showAllPosts, setShowAllPosts] = useState(layout === 'full')

  useEffect(() => {
    setSelectedTag(tagParam)
  }, [tagParam])

  const handleSelectTag = (tag: string | null) => {
    setSelectedTag(tag)
    const params = new URLSearchParams(searchParams.toString())
    if (tag) {
      params.set('tag', tag)
    } else {
      params.delete('tag')
    }
    const query = params.toString() ? `?${params.toString()}` : ''
    router.push(`${pathname}${query}`, { scroll: false })
  }

  const handleClearAllFilters = () => {
    handleSelectTag(null)
    setSearchQuery('')
    setActiveCategory('all')
  }

  // Derive all active tags from posts, prioritizing SITE_TOPICS
  const allTags = useMemo(() => {
    const postTagSet = new Set<string>()
    for (const p of posts) {
      if (p.tags) {
        for (const t of p.tags) postTagSet.add(t)
      }
    }

    return Array.from(new Set([...SITE_TOPICS, ...Array.from(postTagSet)]))
  }, [posts])

  // Count posts per tag for visual tag counts
  const tagCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const p of posts) {
      if (p.tags) {
        for (const t of p.tags) {
          const lower = t.toLowerCase().trim()
          map.set(lower, (map.get(lower) ?? 0) + 1)
        }
      }
    }
    return map
  }, [posts])

  // Filter tags based on selected category tab
  const visibleTags = useMemo(() => {
    if (activeCategory === 'all') return allTags

    return allTags.filter((tag) => CATEGORY_TOPICS[activeCategory].has(normalize(tag)))
  }, [allTags, activeCategory])

  // Filter posts by selected tag & search query
  const filteredPosts = useMemo(() => {
    let result = posts

    if (activeCategory !== 'all') {
      const topics = CATEGORY_TOPICS[activeCategory]
      result = result.filter((post) => post.tags?.some((tag) => topics.has(normalize(tag))))
    }

    if (selectedTag) {
      const lowerTag = selectedTag.toLowerCase().trim()
      result = result.filter(
        (post) => post.tags?.some((tag) => tag.toLowerCase().trim() === lowerTag) ?? false
      )
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      result = result.filter((post) => {
        const matchTitle = post.title.toLowerCase().includes(q)
        const matchDesc = post.description?.toLowerCase().includes(q) ?? false
        const matchTags = post.tags?.some((t) => t.toLowerCase().includes(q)) ?? false
        return matchTitle || matchDesc || matchTags
      })
    }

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
        return sorted.sort((a, b) => {
          const aScore =
            a.likeCount * 10 +
            a.views +
            (Date.now() - a.createdAt.getTime()) / (1000 * 60 * 60 * 24)
          const bScore =
            b.likeCount * 10 +
            b.views +
            (Date.now() - b.createdAt.getTime()) / (1000 * 60 * 60 * 24)
          return bScore - aScore
        })
      }
      default: {
        return sorted
      }
    }
  }, [filteredPosts, sortBy])

  const hasActiveFilter = Boolean(selectedTag) || searchQuery !== '' || activeCategory !== 'all'
  const showFeaturedLead = !hasActiveFilter && sortBy === 'newest' && sortedPosts.length > 2

  // The home page starts with a short list; filtering always shows every match
  const isCollapsed = !showAllPosts && !hasActiveFilter && sortedPosts.length > HOME_POST_COUNT
  const postsToShow = isCollapsed ? sortedPosts.slice(0, HOME_POST_COUNT) : sortedPosts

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
          index < MAX_VISIBLE_TAGS || (selectedTag && normalize(tag) === normalize(selectedTag))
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
      </div>

      <div className='mt-4 flex gap-2'>
        <div className='relative min-w-0 flex-1'>
          <Search
            aria-hidden
            className='text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2'
          />
          <input
            type='text'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder='Search articles'
            aria-label='Search articles'
            className='bg-card placeholder:text-muted-foreground focus:border-primary focus:ring-primary/20 h-12 w-full rounded-full border border-transparent pr-11 pl-11 text-base outline-none focus:ring-3'
          />
          {searchQuery && (
            <button
              type='button'
              onClick={() => setSearchQuery('')}
              className='text-muted-foreground hover:text-foreground absolute top-0.5 right-0.5 flex size-11 cursor-pointer items-center justify-center'
              aria-label='Clear search'
            >
              <X className='size-4' />
            </button>
          )}
        </div>
        <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
          <SelectTrigger
            aria-label='Sort articles'
            className='bg-card h-12! shrink-0 rounded-full border-transparent px-5 sm:w-36'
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
            onClick={() => setActiveCategory(tab.id)}
            className={pillClass(activeCategory === tab.id)}
            aria-pressed={activeCategory === tab.id}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className='mt-3 flex flex-wrap gap-1.5' role='group' aria-label='Topics'>
        {tagsToShow.map((topic) => {
          const isSelected = selectedTag ? normalize(selectedTag) === normalize(topic) : false
          const count = tagCounts.get(normalize(topic)) ?? 0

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

      {sortedPosts.length === 0 ? (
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
      ) : (
        <div
          className={cn('mt-6 grid gap-4 sm:grid-cols-2', layout === 'full' && 'lg:grid-cols-3')}
        >
          {postsToShow.map((post, index) => (
            <PostCard
              key={post.id}
              post={post}
              user={user}
              activeTag={selectedTag}
              onTagClick={handleSelectTag}
              featured={showFeaturedLead && index === 0}
              wide={showFeaturedLead && index === 0 && layout === 'full'}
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

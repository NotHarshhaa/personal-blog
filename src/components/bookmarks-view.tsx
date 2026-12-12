'use client'

import { BookmarkIcon, DownloadIcon, SearchIcon, Trash2Icon } from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import EmptyState from '@/components/empty-state'
import { Frame } from '@/components/frame'
import { pillClass, pillRowClass, tagClass } from '@/components/section'
import { Button, buttonVariants, Input } from '@/components/ui'
import { useBookmarks } from '@/hooks/use-bookmarks'
import { formatPostDate } from '@/utils/format-post-date'

type BookmarkedPost = {
  id: string
  title: string
  description?: string | null
  createdAt: Date | string
  tags?: string[]
}

type BookmarksViewProps = {
  initialPosts?: BookmarkedPost[]
  userId?: string | null
}

type SortOption = 'newest' | 'title-asc'

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'newest', label: 'Newest' },
  { value: 'title-asc', label: 'Title A to Z' }
]

const EMPTY_INITIAL_POSTS: BookmarkedPost[] = []

const SignInNote = () => (
  <Frame className='flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5'>
    <p className='text-muted-foreground'>Log in to save articles and see them on every device.</p>
    <Link
      href='/login?redirect=/bookmarks'
      className={buttonVariants({ variant: 'outline', size: 'sm' })}
    >
      Log in
    </Link>
  </Frame>
)

export const BookmarksView = ({
  initialPosts = EMPTY_INITIAL_POSTS,
  userId
}: BookmarksViewProps) => {
  const serverBookmarks = useMemo(
    () =>
      initialPosts.map((post) => ({
        ...post,
        createdAt: new Date(post.createdAt).toISOString()
      })),
    [initialPosts]
  )
  const {
    bookmarks: localBookmarks,
    toggleBookmark,
    clearBookmarks,
    isLoaded
  } = useBookmarks(userId, serverBookmarks)
  const [search, setSearch] = useState('')
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [confirmClearAll, setConfirmClearAll] = useState(false)

  const allPosts = localBookmarks

  // Extract all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    for (const post of allPosts) {
      if (post.tags) {
        for (const tag of post.tags) {
          tagSet.add(tag.toLowerCase())
        }
      }
    }
    return Array.from(tagSet)
  }, [allPosts])

  // Filter and sort posts
  const filteredPosts = useMemo(() => {
    return allPosts
      .filter((post) => {
        const matchesSearch =
          search.trim() === '' ||
          post.title.toLowerCase().includes(search.toLowerCase()) ||
          post.description?.toLowerCase().includes(search.toLowerCase())

        const matchesTag =
          !selectedTag || post.tags?.some((t) => t.toLowerCase() === selectedTag.toLowerCase())

        return matchesSearch && matchesTag
      })
      .sort((a, b) =>
        sortBy === 'title-asc'
          ? a.title.localeCompare(b.title)
          : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
  }, [allPosts, search, selectedTag, sortBy])

  const handleExportMarkdown = () => {
    if (allPosts.length === 0) return
    const content = [
      `# Saved articles`,
      `*Generated on ${new Date().toLocaleDateString()} — ${allPosts.length} saved articles*\n`,
      ...allPosts.map((p, idx) => {
        return `${idx + 1}. [${p.title}](${globalThis.location.origin}/posts/${p.id})\n   - Saved: ${new Date(p.createdAt).toLocaleDateString()}\n   - Topics: ${(p.tags ?? []).join(', ')}`
      })
    ].join('\n')

    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bookmarks-${new Date().toISOString().slice(0, 10)}.md`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Bookmarks exported as Markdown')
  }

  const handleClearAll = async () => {
    await clearBookmarks()
    setConfirmClearAll(false)
    toast.success('All bookmarks removed')
  }

  if (isLoaded && allPosts.length === 0) {
    return (
      <div className='space-y-6'>
        {!userId && <SignInNote />}
        <EmptyState
          icon={<BookmarkIcon className='size-6' />}
          title='No bookmarks yet'
          description={
            userId
              ? 'Open any article and choose Bookmark to save it here.'
              : 'Log in, then choose Bookmark on any article to save it here.'
          }
          actionText='Browse articles'
          actionHref='/posts'
        />
      </div>
    )
  }

  const noun = allPosts.length === 1 ? 'article' : 'articles'
  const savedLabel =
    filteredPosts.length === allPosts.length
      ? `${allPosts.length} saved ${noun}`
      : `${filteredPosts.length} of ${allPosts.length} saved ${noun}`

  return (
    <div className='space-y-6'>
      {!userId && <SignInNote />}

      <div className='flex flex-col gap-3 sm:flex-row sm:items-center'>
        <div className='relative flex-1'>
          <SearchIcon className='text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2' />
          <Input
            type='search'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search saved articles'
            aria-label='Search saved articles'
            className='bg-card rounded-full pl-11'
          />
        </div>
        <div className='flex gap-2' role='group' aria-label='Sort'>
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              type='button'
              onClick={() => setSortBy(option.value)}
              aria-pressed={sortBy === option.value}
              className={pillClass(sortBy === option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {allTags.length > 0 && (
        <div className={pillRowClass} role='group' aria-label='Filter by topic'>
          <button
            type='button'
            onClick={() => setSelectedTag(null)}
            aria-pressed={selectedTag === null}
            className={pillClass(selectedTag === null)}
          >
            All topics
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type='button'
              onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              aria-pressed={selectedTag === tag}
              className={pillClass(selectedTag === tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      <div className='flex flex-wrap items-center justify-between gap-2'>
        <p className='text-muted-foreground'>{savedLabel}</p>
        <div className='flex flex-wrap items-center gap-1'>
          <Button variant='ghost' size='sm' onClick={handleExportMarkdown}>
            <DownloadIcon />
            Export as Markdown
          </Button>
          {confirmClearAll ? (
            <>
              <Button variant='destructive' size='sm' onClick={handleClearAll}>
                Remove all
              </Button>
              <Button variant='ghost' size='sm' onClick={() => setConfirmClearAll(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <Button variant='ghost' size='sm' onClick={() => setConfirmClearAll(true)}>
              <Trash2Icon />
              Clear all
            </Button>
          )}
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <Frame className='px-5 py-12 text-center'>
          <p className='text-muted-foreground'>No saved article matches your filters.</p>
          <Button
            variant='outline'
            className='mt-4'
            onClick={() => {
              setSearch('')
              setSelectedTag(null)
            }}
          >
            Reset filters
          </Button>
        </Frame>
      ) : (
        <ul className='grid gap-4 md:grid-cols-2'>
          {filteredPosts.map((post) => (
            <li key={post.id}>
              <Frame
                as='article'
                className='hover:border-primary flex h-full flex-col p-5 transition-colors'
              >
                <div className='flex items-start gap-2'>
                  <h2 className='min-w-0 flex-1 text-lg leading-snug font-semibold'>
                    <Link href={`/posts/${post.id}`} className='after:absolute after:inset-0'>
                      {post.title}
                    </Link>
                  </h2>
                  <Button
                    variant='ghost'
                    size='icon'
                    onClick={() => toggleBookmark(post)}
                    className='relative z-10 -mt-2 -mr-2 rounded-full'
                    title='Remove bookmark'
                    aria-label={`Remove bookmark: ${post.title}`}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
                {post.description && (
                  <p className='text-muted-foreground mt-2 line-clamp-2'>{post.description}</p>
                )}
                <div className='mt-auto flex flex-wrap items-center gap-1.5 pt-4'>
                  {post.tags?.map((tag) => (
                    <span key={tag} className={tagClass}>
                      {tag}
                    </span>
                  ))}
                  <time
                    dateTime={formatPostDate(post.createdAt, { format: 'YYYY-MM-DD' })}
                    className='text-muted-foreground ml-auto text-sm'
                  >
                    {formatPostDate(post.createdAt, { relative: true })}
                  </time>
                </div>
              </Frame>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default BookmarksView

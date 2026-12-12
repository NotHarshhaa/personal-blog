'use client'

import type { User } from '@/db/schema'

import { Inbox, Loader2Icon, Search, Trash2Icon } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAction } from 'next-safe-action/hooks'
import { useMemo, useState } from 'react'

import { deleteDraftPostsAction } from '@/actions/delete-draft-posts-action'
import { Frame } from '@/components/frame'
import NewPostButton from '@/components/new-post-button'
import PageHeader from '@/components/page-header'
import PostCard, { type PostCardProps } from '@/components/post-card'
import { IconTile, pillClass, pillRowClass } from '@/components/section'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast
} from '@/components/ui'

type SortOption = 'newest' | 'views' | 'popular' | 'title'
type TabOption = 'published' | 'drafts' | 'all'

type ContentProps = {
  posts: Array<PostCardProps['post']>
  user: User
}

const getEmptyStateTitle = (search: string, activeTab: TabOption): string => {
  if (search) return `No articles match "${search}"`
  if (activeTab === 'drafts') return 'No drafts yet'
  if (activeTab === 'published') return 'No published articles yet'
  return 'No articles found in this view'
}

const getEmptyStateDescription = (search: string, activeTab: TabOption): string => {
  if (search) return 'Try searching with a different term or reset your search filter.'
  if (activeTab === 'drafts') return 'Start a draft for your next tutorial or architecture note.'
  return 'Write and publish your first article.'
}

const sortLabels: Record<SortOption, string> = {
  newest: 'Newest',
  views: 'Most viewed',
  popular: 'Most liked',
  title: 'A to Z'
}

type TabSelectorProps = {
  activeTab: TabOption
  onTabChange: (tab: TabOption) => void
  publishedCount: number
  draftCount: number
  totalCount: number
}

const TabSelector = ({
  activeTab,
  onTabChange,
  publishedCount,
  draftCount,
  totalCount
}: TabSelectorProps) => {
  const tabs: Array<{ value: TabOption; label: string; count: number }> = [
    { value: 'published', label: 'Published', count: publishedCount },
    { value: 'drafts', label: 'Drafts', count: draftCount },
    { value: 'all', label: 'All posts', count: totalCount }
  ]

  return (
    <div className={pillRowClass} role='group' aria-label='Post status'>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type='button'
          onClick={() => onTabChange(tab.value)}
          className={pillClass(activeTab === tab.value)}
          aria-pressed={activeTab === tab.value}
        >
          {tab.label}
          <span className='tabular-nums opacity-70'>{tab.count}</span>
        </button>
      ))}
    </div>
  )
}

export const PostsClient = ({ posts, user }: ContentProps) => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tabParam = searchParams.get('tab')
  const initialTab: TabOption =
    tabParam === 'published' || tabParam === 'drafts' || tabParam === 'all' ? tabParam : 'published'

  const [activeTab, setActiveTab] = useState<TabOption>(initialTab)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [isDeleteAllOpen, setIsDeleteAllOpen] = useState(false)

  const isAdmin = user.role === 'admin'

  const deleteDraftsAction = useAction(deleteDraftPostsAction, {
    onSuccess: () => {
      setIsDeleteAllOpen(false)
      toast.success('All drafts deleted successfully')
      router.refresh()
    },
    onError: ({ error }) => {
      toast.error(error.serverError ?? 'Failed to delete drafts')
    }
  })

  const handleDeleteAllDrafts = async () => {
    await deleteDraftsAction.executeAsync()
  }

  // Calculate Metrics
  const publishedPosts = useMemo(() => posts.filter((post) => post.published), [posts])
  const draftPosts = useMemo(() => posts.filter((post) => !post.published), [posts])
  const totalViews = useMemo(() => posts.reduce((acc, p) => acc + p.views, 0), [posts])
  const totalLikes = useMemo(() => posts.reduce((acc, p) => acc + (p.likeCount || 0), 0), [posts])

  // Regular user: posts they liked
  const likedPosts = useMemo(
    () => posts.filter((p) => p.likes.some((like) => like.userId === user.id)),
    [posts, user.id]
  )

  // Filter posts based on active tab
  const tabPosts = useMemo(() => {
    if (!isAdmin) return likedPosts

    if (activeTab === 'published') return publishedPosts
    if (activeTab === 'drafts') return draftPosts
    return posts
  }, [isAdmin, activeTab, publishedPosts, draftPosts, posts, likedPosts])

  // Apply search query
  const searchFilteredPosts = useMemo(() => {
    if (!search.trim()) return tabPosts
    const q = search.toLowerCase().trim()
    return tabPosts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q) ||
        p.tags?.some((t) => t.toLowerCase().includes(q))
    )
  }, [tabPosts, search])

  // Apply sorting
  const sortedPosts = useMemo(() => {
    const list = [...searchFilteredPosts]
    switch (sortBy) {
      case 'newest': {
        return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      }
      case 'views': {
        return list.sort((a, b) => b.views - a.views)
      }
      case 'popular': {
        return list.sort((a, b) => b.likeCount - a.likeCount)
      }
      case 'title': {
        return list.sort((a, b) => a.title.localeCompare(b.title))
      }
      default: {
        return list
      }
    }
  }, [searchFilteredPosts, sortBy])

  const handleTabChange = (nextTab: TabOption) => {
    setActiveTab(nextTab)
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', nextTab)
    router.push(`/me/posts?${params.toString()}`, { scroll: false })
  }

  let emptyAction: React.ReactNode = null
  if (search) {
    emptyAction = (
      <Button variant='outline' onClick={() => setSearch('')}>
        Clear search
      </Button>
    )
  } else if (isAdmin) {
    emptyAction = <NewPostButton />
  }

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <PageHeader
          title={isAdmin ? 'Your posts' : 'Liked articles'}
          description={
            isAdmin
              ? `${totalViews.toLocaleString()} views and ${totalLikes.toLocaleString()} likes so far.`
              : 'Articles you have liked across the blog.'
          }
          className='mb-0 sm:mb-0'
        />
        {isAdmin && <NewPostButton />}
      </div>

      {isAdmin && (
        <TabSelector
          activeTab={activeTab}
          onTabChange={handleTabChange}
          publishedCount={publishedPosts.length}
          draftCount={draftPosts.length}
          totalCount={posts.length}
        />
      )}

      <div className='flex flex-col gap-3 sm:flex-row'>
        <div className='relative flex-1'>
          <Search className='text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2' />
          <Input
            type='search'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search by title or tag'
            aria-label='Search posts'
            className='bg-card rounded-full pl-11'
          />
        </div>
        <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
          <SelectTrigger
            aria-label='Sort posts'
            className='border-input bg-background shrink-0 rounded-full px-4 sm:w-40'
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(sortLabels) as SortOption[]).map((option) => (
              <SelectItem key={option} value={option}>
                {sortLabels[option]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className='flex min-h-9 flex-wrap items-center justify-between gap-3'>
        <p className='text-muted-foreground'>
          {sortedPosts.length} {sortedPosts.length === 1 ? 'article' : 'articles'}
        </p>
        {isAdmin && activeTab === 'drafts' && draftPosts.length > 0 && (
          <Button
            variant='ghost'
            size='sm'
            onClick={() => setIsDeleteAllOpen(true)}
            disabled={deleteDraftsAction.isExecuting}
            className='text-destructive hover:text-destructive'
          >
            <Trash2Icon />
            Delete all drafts
          </Button>
        )}
      </div>

      {sortedPosts.length === 0 ? (
        <Frame className='flex flex-col items-center px-5 py-14 text-center'>
          <IconTile icon={Inbox} />
          <h2 className='mt-4 text-lg font-semibold'>{getEmptyStateTitle(search, activeTab)}</h2>
          <p className='text-muted-foreground mt-1 max-w-md'>
            {getEmptyStateDescription(search, activeTab)}
          </p>
          <div className='mt-5 empty:hidden'>{emptyAction}</div>
        </Frame>
      ) : (
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {sortedPosts.map((post) => (
            <PostCard key={post.id} post={post} user={user} showAuthor={!isAdmin} />
          ))}
        </div>
      )}

      {/* Delete All Drafts Confirmation Modal */}
      <AlertDialog open={isDeleteAllOpen} onOpenChange={setIsDeleteAllOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete all drafts?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete all {draftPosts.length} drafts. Published posts will
              remain untouched. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteDraftsAction.isExecuting}>Cancel</AlertDialogCancel>
            <Button
              type='button'
              variant='destructive'
              onClick={handleDeleteAllDrafts}
              disabled={deleteDraftsAction.isExecuting}
            >
              {deleteDraftsAction.isExecuting ? (
                <Loader2Icon className='animate-spin' />
              ) : (
                <Trash2Icon />
              )}
              Delete all {draftPosts.length} drafts
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default PostsClient

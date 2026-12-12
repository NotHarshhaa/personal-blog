import type { Metadata } from 'next'

import BookmarksView from '@/components/bookmarks-view'
import PageHeader from '@/components/page-header'
import { getCurrentUser } from '@/lib/auth'
import { getUserBookmarks } from '@/queries/get-user-bookmarks'

export const metadata: Metadata = {
  title: 'Bookmarks',
  description: 'Saved DevOps, cloud architecture, and AI engineering tutorials.'
}

const BookmarksPage = async () => {
  const user = await getCurrentUser()

  let initialPosts: Array<{
    id: string
    title: string
    description?: string | null
    createdAt: Date
    tags?: string[]
  }> = []

  if (user) {
    const { posts } = await getUserBookmarks(user.id)
    initialPosts = posts.map((p) => ({
      ...p,
      createdAt: new Date(p.createdAt)
    }))
  }

  return (
    <>
      <PageHeader
        title='Bookmarks'
        description='Articles you saved to read later, synced to your account.'
      />
      <BookmarksView initialPosts={initialPosts} userId={user?.id ?? null} />
    </>
  )
}

export default BookmarksPage

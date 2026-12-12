import type { Metadata } from 'next'

import { Suspense } from 'react'

import Posts from '@/components/posts'
import PostsPlaceholder from '@/components/posts-placeholder'

export const metadata: Metadata = {
  title: 'Posts',
  description:
    'Browse every dispatch across DevOps, cloud, platform engineering, AI/ML, MLOps, LLMOps, and GenAI — filter by topic or search the archive.'
}

const PostsPage = () => {
  return (
    <section aria-label='All posts'>
      <Suspense fallback={<PostsPlaceholder count={9} />}>
        <Posts />
      </Suspense>
    </section>
  )
}

export default PostsPage

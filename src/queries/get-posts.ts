import { and, desc, eq } from 'drizzle-orm'
import { cache } from 'react'

import { db } from '@/db'
import { posts } from '@/db/schema'
import { withPostEngagement } from '@/utils/get-seeded-view-count'

import { postExtras } from './post-extras'

/** Shared by every section of a page, so one visit runs the query once */
export const getPosts = cache(async () => {
  const result = await db.query.posts.findMany({
    where: and(eq(posts.published, true), eq(posts.visibility, 'public')),
    columns: {
      id: true,
      title: true,
      description: true,
      banner: true,
      createdAt: true,
      published: true,
      views: true,
      baselineViews: true,
      baselineLikes: true,
      tags: true
    },
    extras: postExtras,
    with: {
      user: {
        columns: {
          name: true,
          image: true,
          id: true
        }
      },
      likes: {
        columns: {
          id: true,
          userId: true
        }
      }
    },
    orderBy: desc(posts.createdAt)
  })

  return {
    posts: result.map((post) => withPostEngagement(post))
  }
})

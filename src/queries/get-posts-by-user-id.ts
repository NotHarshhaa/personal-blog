import { desc, eq } from 'drizzle-orm'

import { db } from '@/db'
import { posts } from '@/db/schema'
import { withPostEngagement } from '@/utils/get-seeded-view-count'

import { postExtras } from './post-extras'

export const getPostsByUserId = async (userId: string) => {
  const result = await db.query.posts.findMany({
    where: eq(posts.authorId, userId),
    columns: {
      id: true,
      title: true,
      description: true,
      banner: true,
      published: true,
      createdAt: true,
      views: true,
      baselineViews: true,
      baselineLikes: true,
      tags: true
    },
    extras: postExtras,
    orderBy: desc(posts.createdAt),
    with: {
      likes: {
        columns: {
          id: true,
          userId: true
        }
      },
      user: {
        columns: {
          name: true,
          image: true,
          id: true
        }
      }
    }
  })

  return {
    posts: result.map((post) => withPostEngagement(post))
  }
}

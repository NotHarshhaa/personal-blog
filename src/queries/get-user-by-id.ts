import { and, desc, eq } from 'drizzle-orm'

import { db } from '@/db'
import { posts, users } from '@/db/schema'
import { withPostEngagement } from '@/utils/get-seeded-view-count'

import { postExtras } from './post-extras'

export const getUserById = async (id: string) => {
  const result = await db.query.users.findFirst({
    where: eq(users.id, id),
    columns: {
      name: true,
      image: true,
      bio: true,
      role: true,
      github: true,
      twitter: true,
      linkedin: true,
      createdAt: true
    },
    with: {
      posts: {
        where: and(eq(posts.published, true), eq(posts.visibility, 'public')),
        columns: {
          id: true,
          title: true,
          description: true,
          published: true,
          visibility: true,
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
          }
        }
      }
    }
  })

  return {
    user: result
      ? {
          ...result,
          posts: result.posts.map((post) => withPostEngagement(post))
        }
      : result
  }
}

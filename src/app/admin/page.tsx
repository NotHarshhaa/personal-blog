import { and, desc, eq } from 'drizzle-orm'
import { ChartNoAxesColumnIcon, SquareTerminal } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { Frame } from '@/components/frame'
import PageHeader from '@/components/page-header'
import RefreshEngagementButton from '@/components/refresh-engagement-button'
import { IconTile, Section } from '@/components/section'
import { buttonVariants } from '@/components/ui'
import { db } from '@/db'
import { posts, subscribers } from '@/db/schema'
import { getCurrentUser } from '@/lib/auth'

import { NewsletterDispatcher } from './newsletter-dispatcher'

export default async function AdminPage() {
  const user = await getCurrentUser()

  if (user?.role !== 'admin') {
    redirect('/not-authorized')
  }

  // 1. Fetch active subscribers count
  const activeSubs = await db.query.subscribers.findMany({
    where: eq(subscribers.subscribed, true),
    columns: {
      id: true
    }
  })

  // 2. Fetch published posts for the dispatch pipeline
  const publishedPostsData = await db.query.posts.findMany({
    where: and(eq(posts.published, true), eq(posts.visibility, 'public')),
    orderBy: desc(posts.createdAt),
    columns: {
      id: true,
      title: true,
      description: true,
      content: true,
      tags: true,
      createdAt: true
    },
    with: {
      user: {
        columns: {
          name: true
        }
      }
    }
  })

  const publishedPosts = publishedPostsData.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    content: p.content,
    tags: p.tags,
    createdAt: p.createdAt.toISOString(),
    author: {
      name: p.user.name
    }
  }))

  return (
    <div className='space-y-12'>
      <PageHeader
        title='Admin'
        description='Send the newsletter, refresh article numbers and manage snippets.'
        className='mb-0 sm:mb-0'
      />

      <Section
        id='newsletter'
        title='Send the newsletter'
        description='Turn a published post into an email and send it to every active subscriber through Resend.'
      >
        <NewsletterDispatcher subscriberCount={activeSubs.length} publishedPosts={publishedPosts} />
      </Section>

      <div className='grid gap-4 md:grid-cols-2'>
        <Frame as='section' className='flex flex-col items-start p-5 sm:p-6'>
          <IconTile icon={ChartNoAxesColumnIcon} />
          <h2 className='mt-4 text-xl font-semibold'>Recalculate article metrics</h2>
          <p className='text-muted-foreground mt-1 mb-5'>
            Sync baseline views and engagement for your {publishedPosts.length} published posts,
            based on publication date and reader velocity. Drafts keep their counters hidden.
          </p>
          <div className='mt-auto'>
            <RefreshEngagementButton />
          </div>
        </Frame>
        <Frame as='section' className='flex flex-col items-start p-5 sm:p-6'>
          <IconTile icon={SquareTerminal} />
          <h2 className='mt-4 text-xl font-semibold'>Snippets</h2>
          <p className='text-muted-foreground mt-1 mb-5'>
            Add and edit the short configs shown on /snippets. Every published snippet is also
            available raw at /raw/&lt;id&gt;.
          </p>
          <Link
            href='/admin/snippets'
            className={buttonVariants({ variant: 'outline', className: 'mt-auto' })}
          >
            Manage snippets
          </Link>
        </Frame>
      </div>
    </div>
  )
}

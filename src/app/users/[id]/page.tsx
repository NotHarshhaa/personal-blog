import { ExternalLinkIcon } from 'lucide-react'
import { type Metadata } from 'next'
import { notFound } from 'next/navigation'

import EmptyState from '@/components/empty-state'
import { Frame } from '@/components/frame'
import PostCard from '@/components/post-card'
import { Section } from '@/components/section'
import { buttonVariants } from '@/components/ui'
import UserAvatar from '@/components/user-avatar'
import UserRoleBadge from '@/components/user-role-badge'
import { getCurrentUser } from '@/lib/auth'
import { SITE_URL } from '@/lib/constants'
import { getUserById } from '@/queries/get-user-by-id'

const isSafeExternalUrl = (url: string | null | undefined): url is string => {
  if (!url) return false
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

type UserPageProps = {
  params: Promise<{
    id: string
  }>
}

export const generateMetadata = async (props: UserPageProps): Promise<Metadata> => {
  const { id } = await props.params

  const { user } = await getUserById(id)

  if (!user) {
    return {}
  }

  return {
    title: user.name,
    description: user.bio,
    openGraph: {
      title: user.name,
      description: user.bio ?? undefined,
      type: 'profile',
      url: `${SITE_URL}/users/${id}`
    }
  }
}

const UserPage = async (props: UserPageProps) => {
  const { id } = await props.params
  const currentUser = await getCurrentUser()
  const formattedCurrentUser = currentUser
    ? {
        ...currentUser,
        createdAt: new Date(currentUser.createdAt),
        updatedAt: new Date(currentUser.updatedAt)
      }
    : null
  const { user } = await getUserById(id)

  if (!user) {
    notFound()
  }

  const postsWithDates = user.posts.map((post) => ({
    ...post,
    createdAt: new Date(post.createdAt),
    user: { ...user, id }
  }))

  const totalLikes = user.posts.reduce((acc, post) => acc + (post.likeCount || 0), 0)

  const joined = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  })

  const socialLinks = [
    { href: user.github, label: 'GitHub' },
    { href: user.twitter, label: 'X / Twitter' },
    { href: user.linkedin, label: 'LinkedIn' }
  ].filter((link): link is { href: string; label: string } => isSafeExternalUrl(link.href))

  const stats = [
    { label: 'Articles', value: user.posts.length },
    { label: 'Likes', value: totalLikes.toLocaleString() },
    { label: 'Joined', value: joined }
  ]

  return (
    <div className='space-y-10 sm:space-y-12'>
      <Frame as='header' className='flex flex-col gap-5 p-5 sm:flex-row sm:gap-6 sm:p-8'>
        <div className='relative size-24 shrink-0 overflow-hidden rounded-2xl sm:size-28'>
          <UserAvatar
            fill
            src={user.image}
            alt={user.name}
            userId={id}
            sizes='(max-width: 640px) 96px, 112px'
          />
        </div>
        <div className='min-w-0 flex-1'>
          <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
            <h1 className='text-3xl leading-tight font-semibold sm:text-4xl'>{user.name}</h1>
            <UserRoleBadge role={user.role} />
          </div>
          {user.bio && <p className='text-muted-foreground mt-2 max-w-2xl text-lg'>{user.bio}</p>}
          <dl className='mt-5 flex flex-wrap gap-x-8 gap-y-3'>
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className='text-muted-foreground text-sm'>{stat.label}</dt>
                <dd className='font-heading text-xl font-semibold tabular-nums'>{stat.value}</dd>
              </div>
            ))}
          </dl>
          {socialLinks.length > 0 && (
            <div className='mt-5 flex flex-wrap gap-2'>
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  {link.label}
                  <ExternalLinkIcon />
                </a>
              ))}
            </div>
          )}
        </div>
      </Frame>

      <Section id='articles' title={`Articles by ${user.name}`}>
        {user.posts.length > 0 ? (
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {postsWithDates.map((post) => (
              <PostCard key={post.id} post={post} showAuthor={false} user={formattedCurrentUser} />
            ))}
          </div>
        ) : (
          <EmptyState
            title='No articles yet'
            description='This writer has not published anything so far.'
            showAction={false}
          />
        )}
      </Section>
    </div>
  )
}

export default UserPage

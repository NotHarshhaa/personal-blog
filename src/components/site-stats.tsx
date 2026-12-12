import { Frame } from '@/components/frame'
import { getPosts } from '@/queries/get-posts'
import { formatPostDate } from '@/utils/format-post-date'

/** Totals computed from the published posts. */
const SiteStats = async () => {
  const { posts } = await getPosts()

  const totalViews = posts.reduce((sum, post) => sum + post.views, 0)
  const totalLikes = posts.reduce((sum, post) => sum + post.likeCount, 0)
  const latest = posts[0]?.createdAt ? new Date(posts[0].createdAt) : null

  const stats = [
    { label: 'Articles', value: posts.length },
    { label: 'Views', value: totalViews.toLocaleString('en-US') },
    { label: 'Likes', value: totalLikes.toLocaleString('en-US') },
    { label: 'Last published', value: latest ? formatPostDate(latest, { relative: true }) : '—' }
  ]

  return (
    <section aria-labelledby='stats-title'>
      <h2 id='stats-title' className='mb-4 text-xl font-semibold'>
        The blog so far
      </h2>
      <Frame>
        <dl className='divide-border divide-y'>
          {stats.map((stat) => (
            <div key={stat.label} className='flex items-baseline justify-between gap-4 px-4 py-3'>
              <dt className='text-muted-foreground'>{stat.label}</dt>
              <dd className='font-heading text-lg font-semibold tabular-nums'>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </Frame>
    </section>
  )
}

export default SiteStats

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
      <h2 id='stats-title' className='mb-4 text-2xl font-semibold'>
        The blog so far
      </h2>
      <dl className='border-border grid grid-cols-2 gap-x-6 gap-y-6 border-t pt-5'>
        {stats.map((stat) => (
          <div key={stat.label} className='flex flex-col'>
            <dt className='text-muted-foreground order-2 mt-1'>{stat.label}</dt>
            <dd className='font-heading order-1 text-2xl leading-tight font-semibold tabular-nums'>
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default SiteStats

import { Suspense } from 'react'

import ContinueReading from '@/components/continue-reading'
import DispatchTerminal from '@/components/dispatch-terminal'
import GithubActivity from '@/components/github-activity'
import HomeHero from '@/components/home-hero'
import Posts from '@/components/posts'
import PostsPlaceholder from '@/components/posts-placeholder'
import { Section } from '@/components/section'
import SiteStats from '@/components/site-stats'
import TechStack from '@/components/tech-stack'
import TrendingPosts from '@/components/trending-posts'
import { Skeleton } from '@/components/ui/skeleton'

const HomePage = () => {
  return (
    <div className='space-y-16 sm:space-y-24'>
      <HomeHero />

      <Suspense fallback={null}>
        <ContinueReading />
      </Suspense>

      <div className='grid min-w-0 gap-x-14 gap-y-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start'>
        <section aria-label='Articles' id='archive' className='min-w-0 scroll-mt-24'>
          <Suspense fallback={<PostsPlaceholder />}>
            <Posts layout='rail' />
          </Suspense>
        </section>

        <aside
          aria-label='Trending articles and site stats'
          className='min-w-0 space-y-8 lg:sticky lg:bottom-8 lg:self-end'
        >
          <Suspense fallback={<Skeleton className='h-96 rounded-2xl' />}>
            <TrendingPosts />
          </Suspense>
          <Suspense fallback={<Skeleton className='h-48 rounded-2xl' />}>
            <SiteStats />
          </Suspense>
        </aside>
      </div>

      <GithubActivity username='NotHarshhaa' />

      <TechStack />

      <Section
        id='terminal'
        title='Guest terminal'
        description='Browse the blog from a command line. Type help to see every command.'
      >
        <Suspense fallback={<Skeleton className='h-96 rounded-2xl' />}>
          <DispatchTerminal />
        </Suspense>
      </Section>
    </div>
  )
}

export default HomePage

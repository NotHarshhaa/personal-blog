import {
  ArrowRightIcon,
  ChevronRightIcon,
  CompassIcon,
  MailIcon,
  RssIcon,
  SquareTerminalIcon
} from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui'
import ViewsBadge from '@/components/views-badge'
import { SITE_NAME } from '@/lib/constants'

const SECTIONS = [
  {
    href: '/snippets',
    title: 'Snippet vault',
    note: 'CLI one-liners and curl-ready configs',
    icon: SquareTerminalIcon
  },
  {
    href: '/roadmaps',
    title: 'Engineering roadmaps',
    note: 'Structured K8s and AI infra tracks',
    icon: CompassIcon
  },
  {
    href: '/newsletter',
    title: 'Bi-weekly newsletter',
    note: 'Production notes straight to your inbox',
    icon: MailIcon
  }
] as const

const HomeHero = () => {
  return (
    <header className='panel overflow-hidden rounded-3xl'>
      <div className='px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-20'>
        <h1 className='max-w-[14ch] text-5xl leading-[0.98] font-semibold sm:text-7xl xl:text-8xl'>
          {SITE_NAME}
        </h1>
        <p className='text-muted-foreground mt-6 max-w-3xl text-lg sm:text-xl'>
          Deep dives into Kubernetes clustering, Terraform GitOps, distributed LLMOps, cloud
          architecture, low-latency MLOps and Linux kernel internals, plus platform engineering and
          high-reliability systems design.
        </p>
        <div className='mt-8 flex flex-wrap items-center gap-3'>
          <Button asChild>
            <a href='#archive'>
              Browse articles
              <ArrowRightIcon />
            </a>
          </Button>
          <Button asChild variant='outline'>
            <a href='/feed.xml' target='_blank' rel='noopener noreferrer'>
              <RssIcon />
              RSS feed
            </a>
          </Button>
          <ViewsBadge />
        </div>
      </div>

      <nav aria-label='More on this blog' className='border-border border-t'>
        <ul className='divide-border grid max-md:divide-y md:grid-cols-3 md:divide-x'>
          {SECTIONS.map(({ href, title, note, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className='group hover:bg-card flex h-full items-start gap-4 px-5 py-5 transition-colors focus-visible:-outline-offset-2 sm:px-8 lg:px-12 lg:py-6'
              >
                <Icon aria-hidden className='text-primary mt-0.5 size-5 shrink-0' />
                <span className='min-w-0 flex-1'>
                  <span className='block text-lg leading-snug font-medium'>{title}</span>
                  <span className='text-muted-foreground mt-0.5 block'>{note}</span>
                </span>
                <ChevronRightIcon
                  aria-hidden
                  className='text-muted-foreground mt-1 size-4 shrink-0 transition-transform group-hover:translate-x-0.5'
                />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

export default HomeHero

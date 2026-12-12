import {
  ArrowRightIcon,
  ChevronRightIcon,
  CompassIcon,
  MailIcon,
  RssIcon,
  SquareTerminalIcon
} from 'lucide-react'
import Link from 'next/link'

import { IconTile } from '@/components/section'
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
    <header className='grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center lg:gap-14'>
      <div>
        <h1 className='text-4xl leading-[1.1] font-semibold sm:text-5xl'>{SITE_NAME}</h1>
        <p className='text-muted-foreground mt-4 max-w-2xl text-lg'>
          Deep dives into Kubernetes clustering, Terraform GitOps, distributed LLMOps, cloud
          architecture, low-latency MLOps and Linux kernel internals, plus platform engineering and
          high-reliability systems design.
        </p>
        <div className='mt-6 flex flex-wrap items-center gap-3'>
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

      <nav aria-label='More on this blog'>
        <ul className='border-border bg-card divide-border divide-y overflow-hidden rounded-2xl border'>
          {SECTIONS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className='hover:bg-muted flex items-center gap-4 p-4 transition-colors focus-visible:-outline-offset-2'
              >
                <IconTile icon={item.icon} />
                <span className='min-w-0 flex-1'>
                  <span className='block font-medium'>{item.title}</span>
                  <span className='text-muted-foreground block text-sm'>{item.note}</span>
                </span>
                <ChevronRightIcon aria-hidden className='text-muted-foreground size-4 shrink-0' />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}

export default HomeHero

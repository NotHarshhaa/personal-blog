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
    <header className='panel overflow-hidden rounded-3xl'>
      <div className='px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-20'>
        <h1 className='max-w-[14ch] text-5xl leading-none font-semibold sm:text-7xl xl:text-[5.5rem]'>
          {SITE_NAME}
        </h1>
        <p className='text-muted-foreground mt-6 max-w-3xl text-lg sm:text-xl'>
          Deep dives into AI engineering, tool-enabled AI agents, secure MCP platforms, production
          RAG, distributed LLMOps and MLOps, alongside Kubernetes clustering, Terraform GitOps, and
          cloud-native infrastructure.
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

      <nav aria-label='More on this blog' className='px-3 pb-3 sm:px-4 sm:pb-4'>
        <ul className='group-list md:grid-cols-3'>
          {SECTIONS.map(({ href, title, note, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className='state-layer flex h-full items-center gap-4 px-5 py-5 lg:px-6'
              >
                <IconTile icon={Icon} />
                <span className='min-w-0 flex-1'>
                  <span className='block text-lg leading-snug font-medium'>{title}</span>
                  <span className='text-muted-foreground mt-0.5 block'>{note}</span>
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

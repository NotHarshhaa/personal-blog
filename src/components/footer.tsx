'use client'

import type { ReactNode } from 'react'

import { SiGithub, SiInstagram, SiTelegram, SiX } from '@icons-pack/react-simple-icons'
import { ArrowUp } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import NewsletterCard from '@/components/newsletter-card'
import { openShortcuts } from '@/lib/keyboard-shortcuts'

const PAGES = [
  { href: '/posts', label: 'All articles' },
  { href: '/snippets', label: 'Snippet vault' },
  { href: '/roadmaps', label: 'Roadmaps' },
  { href: '/bookmarks', label: 'Bookmarks' },
  { href: '/newsletter', label: 'Newsletter' }
]

const SOCIALS = [
  { href: 'https://github.com/NotHarshhaa', label: 'GitHub', icon: SiGithub },
  { href: 'https://x.com/NotHarshhaa', label: 'X / Twitter', icon: SiX },
  { href: 'https://t.me/prodevopsguy', label: 'Telegram', icon: SiTelegram },
  { href: 'https://www.instagram.com/harshhaareddy/', label: 'Instagram', icon: SiInstagram }
]

/** These pages carry their own sign-up form, or are work screens. */
const NO_NEWSLETTER = ['/newsletter', '/posts/', '/editor', '/admin', '/me', '/login']

const linkClass =
  'text-muted-foreground hover:text-foreground inline-flex min-h-9 items-center gap-2.5 hover:underline'

const scrollToTop = () => {
  const reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches
  globalThis.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
}

const FooterColumn = ({ title, children }: { title: string; children: ReactNode }) => (
  <div>
    <h2 className='mb-1 font-sans font-semibold tracking-normal'>{title}</h2>
    <ul>{children}</ul>
  </div>
)

const Footer = () => {
  const pathname = usePathname()
  const showNewsletter = !NO_NEWSLETTER.some((path) => pathname.startsWith(path))

  return (
    <footer className='site-shell mt-14 pb-24 sm:mt-16 sm:pb-16'>
      {showNewsletter && <NewsletterCard />}

      <div className='mt-10 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-[2fr_1fr_1fr]'>
        <div className='max-w-md max-sm:col-span-2'>
          <h2 className='mb-2 font-sans font-semibold tracking-normal'>About this blog</h2>
          <p className='text-muted-foreground'>
            Production-grade tutorials, architecture guides and field notes on AI engineering,
            agentic systems, MCP, RAG, LLMOps, MLOps, Kubernetes, Terraform, and cloud-native
            DevOps.
          </p>
          <p className='text-muted-foreground mt-2'>
            Written by <span className='text-foreground font-medium'>Harshhaa Vardhan Reddy</span>.
          </p>
        </div>
        <FooterColumn title='Pages'>
          {PAGES.map((page) => (
            <li key={page.href}>
              <Link href={page.href} className={linkClass}>
                {page.label}
              </Link>
            </li>
          ))}
        </FooterColumn>
        <FooterColumn title='Elsewhere'>
          {SOCIALS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <a href={href} target='_blank' rel='noopener noreferrer' className={linkClass}>
                <Icon aria-hidden className='size-4 shrink-0' />
                {label}
              </a>
            </li>
          ))}
        </FooterColumn>
      </div>

      <div className='border-border text-muted-foreground mt-8 flex flex-wrap items-center gap-x-6 gap-y-1 border-t pt-4 text-sm'>
        <p suppressHydrationWarning className='mr-auto max-sm:w-full'>
          © {new Date().getFullYear()} Harshhaa Vardhan Reddy. All rights reserved.
        </p>
        <Link
          href='/privacy'
          className='hover:text-foreground inline-flex min-h-9 items-center hover:underline'
        >
          Privacy policy
        </Link>
        <a
          href='/feed.xml'
          target='_blank'
          rel='noopener noreferrer'
          className='hover:text-foreground inline-flex min-h-9 items-center hover:underline'
        >
          RSS
        </a>
        <button
          type='button'
          onClick={openShortcuts}
          className='hover:text-foreground hidden min-h-9 cursor-pointer items-center hover:underline lg:inline-flex'
        >
          Keyboard shortcuts
        </button>
        <button
          type='button'
          onClick={scrollToTop}
          className='hover:text-foreground inline-flex min-h-9 cursor-pointer items-center gap-1.5'
        >
          Back to top
          <ArrowUp aria-hidden className='size-4' />
        </button>
      </div>
    </footer>
  )
}

export default Footer

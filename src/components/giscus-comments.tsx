'use client'

import { ExternalLinkIcon } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useRef, useState } from 'react'

import { Frame } from '@/components/frame'
import { Section } from '@/components/section'
import { buttonVariants } from '@/components/ui'

type GiscusCommentsProps = {
  postId: string
  postTitle: string
}

export const GiscusComments = ({ postId, postTitle }: GiscusCommentsProps) => {
  const { resolvedTheme } = useTheme()
  const resolvedThemeRef = useRef(resolvedTheme)
  resolvedThemeRef.current = resolvedTheme
  const containerRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  const repo = process.env.NEXT_PUBLIC_GISCUS_REPO ?? 'NotHarshhaa/personal-blog'
  const repoId = process.env.NEXT_PUBLIC_GISCUS_REPO_ID ?? ''
  const category = process.env.NEXT_PUBLIC_GISCUS_CATEGORY ?? 'Announcements'
  const categoryId = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID ?? ''

  const isConfigured = Boolean(repo && repoId && categoryId)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Mount Giscus script (theme updates are handled via postMessage below)
  useEffect(() => {
    if (!mounted || !isConfigured || !containerRef.current) return

    const giscusTheme = resolvedThemeRef.current === 'dark' ? 'noborder_dark' : 'light'

    // Remove any existing script or iframe inside container
    containerRef.current.innerHTML = ''

    const script = document.createElement('script')
    script.src = 'https://giscus.app/client.js'
    script.dataset.repo = repo
    script.dataset.repoId = repoId
    script.dataset.category = category
    script.dataset.categoryId = categoryId
    script.dataset.mapping = 'specific'
    script.dataset.term = postId
    script.dataset.strict = '0'
    script.dataset.reactionsEnabled = '1'
    script.dataset.emitMetadata = '0'
    script.dataset.inputPosition = 'top'
    script.dataset.theme = giscusTheme
    script.dataset.lang = 'en'
    script.dataset.loading = 'lazy'
    script.crossOrigin = 'anonymous'
    script.async = true

    containerRef.current.append(script)
  }, [mounted, isConfigured, repo, repoId, category, categoryId, postId])

  // PostMessage theme updates to Giscus iframe when theme toggles
  useEffect(() => {
    if (!isConfigured) return

    const giscusTheme = resolvedTheme === 'dark' ? 'noborder_dark' : 'light'
    const iframe = document.querySelector<HTMLIFrameElement>('iframe.giscus-frame')
    if (iframe?.contentWindow) {
      iframe.contentWindow.postMessage(
        { giscus: { setConfig: { theme: giscusTheme } } },
        'https://giscus.app'
      )
    }
  }, [resolvedTheme, isConfigured])

  return (
    <Section
      id='comments'
      title='Comments'
      description='Comments and questions live in GitHub Discussions.'
    >
      {isConfigured ? (
        <div ref={containerRef} className='giscus-wrapper min-h-40 w-full' />
      ) : (
        <Frame className='flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center'>
          <div>
            <h3 className='font-semibold'>Join the discussion on {postTitle}</h3>
            <p className='text-muted-foreground mt-1 max-w-xl'>
              Ask a question or share what worked for you on GitHub.
            </p>
          </div>
          <a
            href={`https://github.com/${repo}/discussions`}
            target='_blank'
            rel='noopener noreferrer'
            className={buttonVariants({ variant: 'outline' })}
          >
            GitHub Discussions
            <ExternalLinkIcon />
          </a>
        </Frame>
      )}
    </Section>
  )
}

export default GiscusComments

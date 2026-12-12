import type { Metadata } from 'next'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Frame } from '@/components/frame'
import { Section, tagLinkClass } from '@/components/section'
import CopyRawButton from '@/components/snippets/copy-raw-button'
import CurlCommand from '@/components/snippets/curl-command'
import { buttonVariants } from '@/components/ui'
import { SITE_TITLE, SITE_URL } from '@/lib/constants'
import { getSnippetById } from '@/queries/get-snippet-by-id'
import { formatPostDate } from '@/utils/format-post-date'
import { getIconByLanguage } from '@/utils/get-icon-by-language'

const SHELL_LANGUAGES = new Set(['bash', 'sh', 'zsh', 'shell', 'powershell'])

type SnippetPageProps = {
  params: Promise<{
    id: string
  }>
}

export const generateMetadata = async (props: SnippetPageProps): Promise<Metadata> => {
  const { id } = await props.params
  const { snippet } = await getSnippetById(id)

  if (!snippet) return {}

  const tagsQuery =
    snippet.tags.length > 0 ? `&tags=${encodeURIComponent(snippet.tags.slice(0, 4).join(','))}` : ''
  const descriptionQuery = snippet.description
    ? `&description=${encodeURIComponent(snippet.description)}`
    : ''
  const ogImageUrl = `${SITE_URL}/api/og?title=${encodeURIComponent(snippet.title)}${descriptionQuery}${tagsQuery}`

  return {
    title: snippet.title,
    description: snippet.description ?? undefined,
    alternates: {
      canonical: `${SITE_URL}/snippets/${id}`
    },
    openGraph: {
      url: `${SITE_URL}/snippets/${id}`,
      type: 'article',
      title: snippet.title,
      description: snippet.description ?? undefined,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: snippet.title,
          type: 'image/png'
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title: snippet.title,
      description: snippet.description ?? undefined,
      images: [ogImageUrl]
    }
  }
}

const SnippetPage = async (props: SnippetPageProps) => {
  const { id } = await props.params
  const { snippet } = await getSnippetById(id)

  if (!snippet) {
    notFound()
  }

  const isShell = SHELL_LANGUAGES.has(snippet.language.toLowerCase())
  const rawUrl = `${SITE_URL}/raw/${snippet.id}`
  const curlCommand = `curl -fsSL ${rawUrl}`
  const curlPipeCommand = `${curlCommand} | bash`
  const Icon = getIconByLanguage(snippet.language)
  const dateTime = formatPostDate(snippet.createdAt, { format: 'YYYY-MM-DD' })
  const lineCount = snippet.code.split('\n').length

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: snippet.title,
    description: snippet.description,
    codeSample: snippet.code,
    codeRepository: rawUrl,
    programmingLanguage: snippet.language,
    datePublished: snippet.createdAt.toISOString(),
    dateModified: snippet.updatedAt.toISOString(),
    author: {
      '@type': 'Person',
      name: snippet.user.name,
      url: `${SITE_URL}/users/${snippet.user.id}`
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_TITLE,
      url: SITE_URL
    },
    keywords: snippet.tags.join(', ')
  }

  return (
    <article className='mx-auto max-w-3xl'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <header>
        <Link
          href='/snippets'
          className='text-muted-foreground hover:text-foreground inline-flex min-h-9 items-center gap-1.5 text-sm font-medium'
        >
          <ArrowLeft aria-hidden className='size-4' />
          All snippets
        </Link>
        <h1 className='mt-3 text-3xl leading-tight font-semibold sm:text-4xl'>{snippet.title}</h1>
        {snippet.description && (
          <p className='text-muted-foreground mt-3 text-lg'>{snippet.description}</p>
        )}
        <p className='text-muted-foreground mt-4 flex flex-wrap items-center gap-x-4 gap-y-1'>
          <span>{snippet.user.name}</span>
          <time dateTime={dateTime}>{formatPostDate(snippet.createdAt, { relative: true })}</time>
        </p>
        {snippet.tags.length > 0 && (
          <ul className='mt-4 flex flex-wrap gap-1.5' aria-label='Snippet topics'>
            {snippet.tags.map((tag) => (
              <li key={tag}>
                <Link href={`/snippets?tag=${encodeURIComponent(tag)}`} className={tagLinkClass}>
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </header>

      <Frame as='section' aria-label='Source' className='mt-8 overflow-hidden'>
        <div className='border-border flex items-center justify-between gap-3 border-b py-2 pr-2 pl-4 sm:pl-5'>
          <span className='flex items-center gap-2 text-sm'>
            <Icon className='size-4' />
            <span className='font-medium'>{snippet.language}</span>
            <span className='text-muted-foreground'>
              {lineCount} {lineCount === 1 ? 'line' : 'lines'}
            </span>
          </span>
          <span className='flex items-center gap-1'>
            <a
              href={`/raw/${snippet.id}`}
              target='_blank'
              rel='noopener noreferrer'
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              View raw
            </a>
            <CopyRawButton text={snippet.code} successMessage={`"${snippet.title}" copied`} />
          </span>
        </div>
        <pre className='bg-muted/50 overflow-x-auto p-4 font-mono text-sm leading-relaxed sm:p-5'>
          <code>{snippet.code}</code>
        </pre>
      </Frame>

      <Section
        id='fetch'
        title={isShell ? 'Run it from your shell' : 'Fetch it with curl'}
        className='mt-12'
      >
        <CurlCommand
          command={isShell ? curlPipeCommand : curlCommand}
          hint={
            isShell
              ? 'Pipes the raw source straight into your shell. Review the raw output first if you are cautious.'
              : 'Fetches the raw snippet. Review it, then redirect or pipe it however you like.'
          }
        />
        <p className='text-muted-foreground mt-4'>
          Permanent raw link:{' '}
          <a
            href={`/raw/${snippet.id}`}
            target='_blank'
            rel='noopener noreferrer'
            className='text-primary break-all underline underline-offset-2'
          >
            {rawUrl}
          </a>
        </p>
      </Section>
    </article>
  )
}

export default SnippetPage

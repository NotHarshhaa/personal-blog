import Link from 'next/link'

import { Frame } from '@/components/frame'
import { tagLinkClass } from '@/components/section'
import CopyRawButton from '@/components/snippets/copy-raw-button'
import { formatPostDate } from '@/utils/format-post-date'
import { getIconByLanguage } from '@/utils/get-icon-by-language'

export type SnippetCardData = {
  id: string
  title: string
  description: string | null
  code: string
  language: string
  tags: string[]
  createdAt: Date
}

const PREVIEW_LINE_COUNT = 6

const SnippetCard = ({ snippet }: { snippet: SnippetCardData }) => {
  const Icon = getIconByLanguage(snippet.language)
  const lines = snippet.code.split('\n')
  const preview = lines.slice(0, PREVIEW_LINE_COUNT).join('\n')
  const hasMore = lines.length > PREVIEW_LINE_COUNT
  const dateTime = formatPostDate(snippet.createdAt, { format: 'YYYY-MM-DD' })

  return (
    <Frame as='article' className='hover:border-primary flex flex-col p-5 transition-colors'>
      <div className='flex items-start gap-3'>
        <div className='min-w-0 flex-1'>
          <h2 className='text-lg leading-snug font-semibold'>
            <Link href={`/snippets/${snippet.id}`} className='hover:text-primary'>
              {snippet.title}
            </Link>
          </h2>
          <p className='text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 text-sm'>
            <span className='text-foreground inline-flex items-center gap-1.5'>
              <Icon className='size-4' />
              {snippet.language}
            </span>
            <span>
              {lines.length} {lines.length === 1 ? 'line' : 'lines'}
            </span>
            <time dateTime={dateTime}>{formatPostDate(snippet.createdAt, { relative: true })}</time>
          </p>
        </div>
        <CopyRawButton text={snippet.code} successMessage={`"${snippet.title}" copied`} />
      </div>

      {snippet.description && (
        <p className='text-muted-foreground mt-3 line-clamp-3'>{snippet.description}</p>
      )}

      <pre className='bg-muted/60 mt-4 overflow-x-auto rounded-xl p-4 font-mono text-sm leading-relaxed'>
        <code>
          {preview}
          {hasMore && '\n…'}
        </code>
      </pre>

      {snippet.tags.length > 0 && (
        <ul className='mt-auto flex flex-wrap gap-1.5 pt-4' aria-label='Snippet topics'>
          {snippet.tags.map((tag) => (
            <li key={tag}>
              <Link href={`/snippets?tag=${encodeURIComponent(tag)}`} className={tagLinkClass}>
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Frame>
  )
}

export default SnippetCard

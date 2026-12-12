import Link from 'next/link'

import EmptyState from '@/components/empty-state'
import { Frame } from '@/components/frame'
import { pillClass, pillRowClass } from '@/components/section'
import SnippetCard from '@/components/snippets/snippet-card'
import { buttonVariants } from '@/components/ui'
import { getSnippets } from '@/queries/get-snippets'
import { cn } from '@/utils'

type SnippetsProps = {
  tag?: string
}

const Snippets = async ({ tag }: SnippetsProps) => {
  const { snippets } = await getSnippets()

  const activeTag = tag?.trim()
  const filtered = activeTag
    ? snippets.filter((snippet) =>
        snippet.tags.some((t) => t.toLowerCase() === activeTag.toLowerCase())
      )
    : snippets

  const allTags = [...new Set(snippets.flatMap((snippet) => snippet.tags))].toSorted((a, b) =>
    a.localeCompare(b)
  )

  if (snippets.length === 0) {
    return (
      <EmptyState
        title='No snippets yet'
        description='Snippets are short, production-grade fixes: kubectl JSONPath tricks, Terraform state surgery, GPG signing repairs and Docker optimizations.'
        showAction={false}
      />
    )
  }

  return (
    <div className='space-y-6'>
      {allTags.length > 0 && (
        <nav aria-label='Snippet topic filters' className={pillRowClass}>
          <Link
            href='/snippets'
            className={pillClass(!activeTag)}
            aria-current={activeTag ? undefined : 'page'}
          >
            All
          </Link>
          {allTags.map((t) => {
            const isActive = activeTag?.toLowerCase() === t.toLowerCase()

            return (
              <Link
                key={t}
                href={`/snippets?tag=${encodeURIComponent(t)}`}
                className={pillClass(isActive)}
                aria-current={isActive ? 'page' : undefined}
              >
                {t}
              </Link>
            )
          })}
        </nav>
      )}

      {filtered.length === 0 ? (
        <Frame className='px-5 py-12 text-center'>
          <p className='text-muted-foreground'>No snippets tagged {activeTag}</p>
          <Link href='/snippets' className={cn(buttonVariants({ variant: 'outline' }), 'mt-4')}>
            Clear filter
          </Link>
        </Frame>
      ) : (
        <>
          {activeTag && (
            <p className='text-muted-foreground'>
              {filtered.length} snippet{filtered.length === 1 ? '' : 's'} tagged {activeTag}
            </p>
          )}
          <div className='grid gap-4 lg:grid-cols-2'>
            {filtered.map((snippet) => (
              <SnippetCard key={snippet.id} snippet={snippet} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default Snippets

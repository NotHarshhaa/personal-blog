import type { Metadata } from 'next'

import { Suspense } from 'react'

import PageHeader from '@/components/page-header'
import Snippets from '@/components/snippets/snippets'
import SnippetsPlaceholder from '@/components/snippets/snippets-placeholder'
import { SITE_URL } from '@/lib/constants'

export const metadata: Metadata = {
  title: 'Snippet Vault',
  description:
    'A lightweight feed of 30-second, battle-tested configs — kubectl JSONPath queries, Terraform state surgery, GPG/Git signing fixes, and Docker multi-stage optimizations. Copy raw or pipe straight into your shell with curl.',
  alternates: {
    canonical: `${SITE_URL}/snippets`,
    types: {
      'application/rss+xml': [{ url: '/snippets/feed.xml', title: 'Snippet Vault RSS Feed' }]
    }
  }
}

type SnippetsPageProps = {
  searchParams: Promise<{
    tag?: string
  }>
}

const SnippetsPage = async (props: SnippetsPageProps) => {
  const { tag } = await props.searchParams

  return (
    <>
      <PageHeader
        title='Snippets'
        description='Short, tested fixes you can copy raw or fetch with curl. Each takes about 30 seconds to read.'
      />
      <Suspense key={tag} fallback={<SnippetsPlaceholder />}>
        <Snippets tag={tag} />
      </Suspense>
    </>
  )
}

export default SnippetsPage

import type { Metadata } from 'next'

import { desc } from 'drizzle-orm'
import { redirect } from 'next/navigation'

import PageHeader from '@/components/page-header'
import SnippetManager, { type ManagedSnippet } from '@/components/snippets/snippet-manager'
import { db } from '@/db'
import { snippets } from '@/db/schema'
import { getCurrentUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Manage snippets',
  robots: { index: false, follow: false }
}

export default async function AdminSnippetsPage() {
  const user = await getCurrentUser()

  if (user?.role !== 'admin') {
    redirect('/not-authorized')
  }

  const rows = await db.query.snippets.findMany({
    orderBy: desc(snippets.createdAt),
    columns: {
      id: true,
      title: true,
      description: true,
      code: true,
      language: true,
      tags: true,
      published: true,
      createdAt: true,
      updatedAt: true
    }
  })

  const managedSnippets: ManagedSnippet[] = rows.map((snippet) => ({
    id: snippet.id,
    title: snippet.title,
    description: snippet.description,
    code: snippet.code,
    language: snippet.language,
    tags: snippet.tags,
    published: snippet.published,
    createdAt: snippet.createdAt.toISOString(),
    updatedAt: snippet.updatedAt.toISOString()
  }))

  return (
    <>
      <PageHeader
        title='Manage snippets'
        description='Published snippets appear on /snippets and are available raw at /raw/<id>.'
      />
      <SnippetManager initialSnippets={managedSnippets} />
    </>
  )
}

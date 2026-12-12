'use client'

import { CheckIcon, EyeIcon, Loader2Icon, SendIcon, UsersIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { dispatchNewsletterAction } from '@/actions/dispatch-newsletter-action'
import { Frame } from '@/components/frame'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui'
import { SITE_URL } from '@/lib/constants'
import { compilePostToMonospaceEmail } from '@/lib/email-dispatch'

export type PublishedPostOption = {
  id: string
  title: string
  description?: string | null
  content?: string | null
  tags?: string[]
  createdAt: string
  author: {
    name: string
  }
}

type NewsletterDispatcherProps = {
  subscriberCount: number
  publishedPosts: PublishedPostOption[]
}

export function NewsletterDispatcher({
  subscriberCount,
  publishedPosts
}: Readonly<NewsletterDispatcherProps>) {
  const [selectedPostId, setSelectedPostId] = useState<string>(publishedPosts[0]?.id ?? '')
  const [isSending, setIsSending] = useState(false)
  const [lastDispatchedId, setLastDispatchedId] = useState<string | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)

  const selectedPost = publishedPosts.find((p) => p.id === selectedPostId)

  const handleDispatch = async () => {
    if (!selectedPostId) {
      toast.error('Please select an article to send')
      return
    }

    if (subscriberCount === 0) {
      toast.error('There are no active subscribers to send to')
      return
    }

    const confirmed = globalThis.confirm(
      `Send this newsletter?\n\nArticle: "${selectedPost?.title}"\nRecipients: ${subscriberCount} active subscriber(s)`
    )

    if (!confirmed) return

    setIsSending(true)
    try {
      const res = await dispatchNewsletterAction({ postId: selectedPostId })

      if (res?.data?.success) {
        setLastDispatchedId(selectedPostId)
        toast.success(res.data.message)
      } else {
        toast.error(res?.serverError ?? res?.data?.message ?? 'Failed to send the newsletter')
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'An unexpected error occurred')
    } finally {
      setIsSending(false)
    }
  }

  const renderButtonContent = () => {
    if (isSending) {
      return (
        <>
          <Loader2Icon className='animate-spin' />
          <span>Sending...</span>
        </>
      )
    }

    if (lastDispatchedId === selectedPostId) {
      return (
        <>
          <CheckIcon />
          <span>Sent</span>
        </>
      )
    }

    return (
      <>
        <SendIcon />
        <span>Send to {subscriberCount.toLocaleString()} subscribers</span>
      </>
    )
  }

  // Generate preview email markup
  const previewEmail = selectedPost
    ? compilePostToMonospaceEmail(
        {
          ...selectedPost,
          createdAt: new Date(selectedPost.createdAt)
        },
        {
          siteUrl: SITE_URL,
          unsubscribeUrl: `${SITE_URL}/api/newsletter/unsubscribe?email=test@example.com`
        }
      )
    : null

  if (publishedPosts.length === 0) {
    return (
      <Frame className='text-muted-foreground p-8 text-center'>
        No published posts found. Publish an article first, then send it from here.
      </Frame>
    )
  }

  return (
    <Frame className='space-y-5 p-5 sm:p-6'>
      <p className='flex items-center gap-2'>
        <UsersIcon aria-hidden className='text-primary size-5' />
        <span>
          <span className='font-semibold tabular-nums'>{subscriberCount.toLocaleString()}</span>{' '}
          <span className='text-muted-foreground'>active subscribers</span>
        </span>
      </p>

      <div className='space-y-2'>
        <label htmlFor='post-selector' className='block font-medium'>
          Article to send
        </label>
        <select
          id='post-selector'
          value={selectedPostId}
          onChange={(e) => setSelectedPostId(e.target.value)}
          className='border-input bg-background focus:border-primary h-11 w-full rounded-xl border px-3 outline-none'
        >
          {publishedPosts.map((post) => (
            <option key={post.id} value={post.id}>
              {post.title} ({post.createdAt.split('T')[0]})
            </option>
          ))}
        </select>
      </div>

      {selectedPost && (
        <div className='bg-muted/50 rounded-xl p-4'>
          <p className='text-muted-foreground text-sm'>By {selectedPost.author.name}</p>
          {selectedPost.description && (
            <p className='mt-1 line-clamp-2'>{selectedPost.description}</p>
          )}
          {selectedPost.tags && selectedPost.tags.length > 0 && (
            <p className='text-muted-foreground mt-2 text-sm'>{selectedPost.tags.join(', ')}</p>
          )}
        </div>
      )}

      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
          <DialogTrigger asChild>
            <Button variant='outline'>
              <EyeIcon />
              Preview email
            </Button>
          </DialogTrigger>
          <DialogContent className='max-h-[85dvh] max-w-3xl overflow-y-auto'>
            <DialogHeader>
              <DialogTitle>Email preview</DialogTitle>
              <DialogDescription>Subject: {previewEmail?.subject}</DialogDescription>
            </DialogHeader>
            {previewEmail && (
              <iframe
                srcDoc={previewEmail.html}
                title='Email preview'
                className='border-border h-[520px] w-full rounded-xl border bg-white'
                sandbox='allow-same-origin'
              />
            )}
          </DialogContent>
        </Dialog>

        <Button onClick={handleDispatch} disabled={isSending || subscriberCount === 0}>
          {renderButtonContent()}
        </Button>
      </div>
    </Frame>
  )
}

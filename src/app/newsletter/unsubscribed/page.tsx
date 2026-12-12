'use client'

import { CheckCircle2Icon, MailXIcon } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'

import { subscribeNewsletterAction } from '@/actions/subscribe-newsletter-action'
import { Frame } from '@/components/frame'
import { IconTile } from '@/components/section'
import { Button, toast } from '@/components/ui'
import { cn } from '@/utils'

function UnsubscribedContent() {
  const searchParams = useSearchParams()
  const email = searchParams.get('email') ?? ''
  const errorParam = searchParams.get('error')
  const isInvalidToken = errorParam === 'invalid_token'
  const [resubscribed, setResubscribed] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleResubscribe = async () => {
    if (!email) return
    setLoading(true)
    try {
      const res = await subscribeNewsletterAction({ email })
      if (res?.data?.success) {
        setResubscribed(true)
        toast.success(res.data.message)
      } else {
        toast.error(res?.serverError ?? 'Failed to reactivate subscription')
      }
    } catch {
      toast.error('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const getConfirmationMessage = () => {
    if (isInvalidToken) {
      return 'This unsubscribe link is invalid or expired. Please use the unsubscribe link from your latest newsletter email.'
    }
    if (resubscribed) {
      return `You are once again subscribed with ${email}.`
    }
    if (email) {
      return `${email} has been removed from the newsletter.`
    }
    return 'Your email address has been removed from the newsletter.'
  }

  let headingText = 'You are unsubscribed'
  if (isInvalidToken) {
    headingText = 'This link does not work'
  } else if (resubscribed) {
    headingText = 'You are subscribed again'
  }

  return (
    <Frame className='mx-auto max-w-xl px-6 py-10 text-center'>
      <IconTile
        icon={resubscribed ? CheckCircle2Icon : MailXIcon}
        className={cn('mx-auto', !resubscribed && 'bg-muted text-muted-foreground')}
      />
      <h1 className='mt-5 text-2xl font-semibold sm:text-3xl'>{headingText}</h1>
      <p className='text-muted-foreground mt-2 break-words'>{getConfirmationMessage()}</p>

      <div className='mt-6 flex flex-wrap justify-center gap-2'>
        {email && !isInvalidToken && !resubscribed && (
          <Button variant='outline' onClick={handleResubscribe} disabled={loading}>
            {loading ? 'Resubscribing...' : 'Resubscribe'}
          </Button>
        )}
        <Button asChild variant={resubscribed ? 'default' : 'ghost'}>
          <Link href='/'>Back to the blog</Link>
        </Button>
      </div>
    </Frame>
  )
}

export default function UnsubscribedPage() {
  return (
    <Suspense
      fallback={<p className='text-muted-foreground p-8 text-center'>Checking your link...</p>}
    >
      <UnsubscribedContent />
    </Suspense>
  )
}

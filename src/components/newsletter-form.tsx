'use client'

import { CheckCircleIcon } from 'lucide-react'
import { useState } from 'react'

import { subscribeNewsletterAction } from '@/actions/subscribe-newsletter-action'
import { Button, Input, toast } from '@/components/ui'

/** Email field and button used everywhere people can subscribe. */
const NewsletterForm = () => {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [subscribed, setSubscribed] = useState(false)

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault()
    if (!email.trim() || loading) return

    setLoading(true)
    try {
      const res = await subscribeNewsletterAction({ email })
      if (res?.data?.success) {
        setSubscribed(true)
        setEmail('')
        toast.success(res.data.message)
      } else {
        toast.error(res?.serverError ?? 'Failed to subscribe. Please try again.')
      }
    } catch {
      toast.error('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (subscribed) {
    return (
      <p role='status' className='text-primary flex items-center gap-2 font-medium'>
        <CheckCircleIcon aria-hidden className='size-5 shrink-0' />
        You are subscribed. See you in the next issue.
      </p>
    )
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className='flex flex-col gap-2 sm:flex-row'>
        <Input
          type='email'
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder='engineer@company.com'
          aria-label='Email address'
          autoComplete='email'
        />
        <Button type='submit' disabled={loading}>
          {loading ? 'Joining...' : 'Subscribe'}
        </Button>
      </form>
      <p className='text-muted-foreground mt-2 text-sm'>
        Strictly technical. Unsubscribe with one click.
      </p>
    </div>
  )
}

export default NewsletterForm

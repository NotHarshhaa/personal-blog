'use client'

import { Loader2Icon } from 'lucide-react'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { useState } from 'react'

import { Button } from '@/components/ui'

const LoginButton = () => {
  const [loading, setLoading] = useState(false)
  const searchParams = useSearchParams()
  const rawRedirect = searchParams.get('redirect')
  const callbackUrl =
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/'

  return (
    <Button
      onClick={() => {
        setLoading(true)
        void signIn('google', { callbackUrl })
      }}
      variant='outline'
      size='lg'
      className='w-full'
      disabled={loading}
      aria-label='Continue with Google'
    >
      {loading ? (
        <Loader2Icon className='animate-spin' />
      ) : (
        <Image src='/images/google.svg' alt='' width={18} height={18} className='shrink-0' />
      )}
      <span>Continue with Google</span>
    </Button>
  )
}

export default LoginButton

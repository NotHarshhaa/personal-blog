import type { Metadata } from 'next'

import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'

import { Frame } from '@/components/frame'
import { Skeleton } from '@/components/ui'
import { getCurrentUser } from '@/lib/auth'

import LoginButton from './login-button'

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Log in to DevOps, Cloud & AI Space'
}

const LoginPage = async () => {
  const user = await getCurrentUser()

  if (user) {
    redirect('/')
  }

  return (
    <div className='flex justify-center py-6 sm:py-14'>
      <Frame className='w-full max-w-md px-6 py-10 text-center sm:px-10'>
        <h1 className='text-3xl font-semibold'>Welcome back</h1>
        <p className='text-muted-foreground mt-2'>
          Log in to DevOps, Cloud & AI Space to like and save articles, and manage your posts.
        </p>

        <div className='mt-8'>
          <Suspense fallback={<Skeleton className='h-12 w-full' />}>
            <LoginButton />
          </Suspense>
        </div>

        <div className='text-muted-foreground mt-8 space-y-1 text-sm'>
          <p>
            By continuing, you agree to our{' '}
            <Link href='/privacy' className='text-foreground underline underline-offset-2'>
              privacy policy
            </Link>
            .
          </p>
          <p>
            Need help?{' '}
            <a
              href='mailto:harshhaa03@gmail.com'
              className='text-foreground underline underline-offset-2'
            >
              Contact support
            </a>
          </p>
        </div>
      </Frame>
    </div>
  )
}

export default LoginPage

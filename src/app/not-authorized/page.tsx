import { ArrowLeftIcon, LockKeyholeIcon } from 'lucide-react'
import Link from 'next/link'

import ErrorState from '@/components/error-state'
import { buttonVariants } from '@/components/ui'

const NotAuthorized = () => {
  return (
    <ErrorState
      status='403 · Access restricted'
      title='This area is private'
      description='Your current account does not have permission to view this page. Return to the blog or sign in with an authorized account to continue.'
      icon={LockKeyholeIcon}
      actions={
        <>
          <Link href='/' className={buttonVariants({ size: 'lg' })}>
            <ArrowLeftIcon className='size-4' />
            Return home
          </Link>
          <Link href='/login' className={buttonVariants({ variant: 'outline', size: 'lg' })}>
            Sign in
          </Link>
        </>
      }
    />
  )
}

export default NotAuthorized

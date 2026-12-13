'use client'

import { FileText, Plus } from 'lucide-react'
import Link from 'next/link'

import { Frame, FrameBody } from '@/components/frame'
import { buttonVariants } from '@/components/ui'

type EmptyStateProps = {
  title?: string
  description?: string
  actionText?: string
  actionHref?: string
  icon?: React.ReactNode
  showAction?: boolean
}

const EmptyState = ({
  title = 'No posts yet',
  description = 'Be the first to share your thoughts and experiences.',
  actionText = 'Create post',
  actionHref = '/editor',
  icon,
  showAction = true
}: EmptyStateProps) => {
  return (
    <Frame>
      <FrameBody className='flex flex-col items-center py-16 text-center'>
        <span className='bg-tonal text-tonal-foreground mb-4 flex size-14 items-center justify-center rounded-2xl'>
          {icon ?? <FileText className='size-6' />}
        </span>
        <h3 className='text-lg font-semibold'>{title}</h3>
        <p className='text-muted-foreground mt-1 max-w-md'>{description}</p>
        {showAction && (
          <Link href={actionHref} className={buttonVariants({ className: 'mt-6' })}>
            {actionHref === '/editor' && <Plus />}
            {actionText}
          </Link>
        )}
      </FrameBody>
    </Frame>
  )
}

export default EmptyState

import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Frame } from '@/components/frame'
import { cn } from '@/lib/utils'

type ErrorStateProps = {
  status: string
  title: string
  description: string
  icon: LucideIcon
  actions: ReactNode
  className?: string
}

const ErrorState = ({
  status,
  title,
  description,
  icon: Icon,
  actions,
  className
}: ErrorStateProps) => {
  return (
    <Frame
      className={cn(
        'mx-auto flex max-w-2xl flex-col items-center px-5 py-12 text-center sm:py-16',
        className
      )}
    >
      <span
        aria-hidden
        className='bg-tonal text-tonal-foreground flex size-14 items-center justify-center rounded-2xl'
      >
        <Icon className='size-7' />
      </span>
      <p className='text-muted-foreground mt-5 text-sm font-medium'>{status}</p>
      <h1 className='mt-1 text-3xl font-semibold sm:text-4xl'>{title}</h1>
      <p className='text-muted-foreground mt-3 max-w-xl text-lg'>{description}</p>
      <div className='mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row'>
        {actions}
      </div>
    </Frame>
  )
}

export default ErrorState

import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

type PageHeaderProps = {
  title: string
  description?: ReactNode
  className?: string
  children?: ReactNode
}

const PageHeader = ({ title, description, className, children }: PageHeaderProps) => (
  <header className={cn('mb-8 max-w-4xl px-2 pt-2 sm:mb-12 sm:pt-6', className)}>
    <h1 className='text-4xl leading-[1.05] font-semibold sm:text-6xl'>{title}</h1>
    {description != null && (
      <p className='text-muted-foreground mt-4 max-w-2xl text-lg'>{description}</p>
    )}
    {children != null && <div className='mt-5'>{children}</div>}
  </header>
)

export default PageHeader

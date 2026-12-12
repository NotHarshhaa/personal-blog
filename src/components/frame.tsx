import type { HTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/utils'

type FrameProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode
  as?: 'div' | 'section' | 'article' | 'aside' | 'header' | 'footer'
}

/** The card every panel on the site sits in. */
export function Frame({ children, className, as: Comp = 'div', ...props }: Readonly<FrameProps>) {
  return (
    <Comp
      className={cn('border-border bg-card relative min-w-0 rounded-2xl border', className)}
      {...props}
    >
      {children}
    </Comp>
  )
}

type FrameHeaderProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode
  label?: ReactNode
}

/** Card title on the left, optional controls on the right. */
export function FrameHeader({ children, label, className, ...props }: Readonly<FrameHeaderProps>) {
  return (
    <div
      className={cn(
        'border-border flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-4 py-3 sm:px-5',
        className
      )}
      {...props}
    >
      {label != null && (
        <span className='font-heading text-foreground text-lg font-semibold tracking-tight'>
          {label}
        </span>
      )}
      {children}
    </div>
  )
}

export function FrameBody({
  children,
  className,
  ...props
}: Readonly<HTMLAttributes<HTMLDivElement>>) {
  return (
    <div className={cn('p-4 sm:p-5', className)} {...props}>
      {children}
    </div>
  )
}

import type { ComponentType, ReactNode } from 'react'

import { cn } from '@/lib/utils'

type SectionProps = {
  id: string
  title: string
  description?: ReactNode
  action?: ReactNode
  className?: string
  children: ReactNode
}

/** Title row above, content below. Used for every section on the site. */
export const Section = ({ id, title, description, action, className, children }: SectionProps) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className={cn('min-w-0 scroll-mt-24', className)}
  >
    <div className='mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 px-2'>
      <div>
        <h2 id={`${id}-title`} className='text-3xl leading-tight font-semibold sm:text-4xl'>
          {title}
        </h2>
        {description != null && (
          <p className='text-muted-foreground mt-2 max-w-2xl text-lg'>{description}</p>
        )}
      </div>
      {action}
    </div>
    {children}
  </section>
)

type IconTileProps = {
  icon: ComponentType<{ className?: string }>
  className?: string
}

export const IconTile = ({ icon: Icon, className }: IconTileProps) => (
  <span
    aria-hidden
    className={cn(
      'bg-tonal text-tonal-foreground flex size-11 shrink-0 items-center justify-center rounded-full',
      className
    )}
  >
    <Icon className='size-5' />
  </span>
)

/** Filter pill styling, shared by every row of filters. */
export const pillClass = (active: boolean) =>
  cn(
    'inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 px-4 text-sm font-medium whitespace-nowrap transition-[background-color,border-radius] duration-200',
    // Selecting a filter also rounds it off, as Material's button groups do
    active
      ? 'bg-primary text-primary-foreground rounded-[1.25rem]'
      : 'bg-tonal text-tonal-foreground hover:bg-tonal/70 rounded-xl'
  )

/** Scrolls sideways on phones and wraps from the `sm` breakpoint up. */
export const pillRowClass =
  'no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0'

/** Topic tag, plain or as a link. */
export const tagClass = 'bg-muted inline-block rounded-lg px-2.5 py-1 text-sm'
export const tagLinkClass = cn(tagClass, 'hover:bg-primary/10 hover:text-primary transition-colors')

/** Round 44px icon button used in the header and footer. */
export const iconButtonClass =
  'text-muted-foreground hover:bg-muted hover:text-foreground relative inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors'

/**
 * Round 44px button that floats over the page. Filled, because content scrolls behind it, so the
 * hover color has to stay opaque too.
 */
export const floatingButtonClass =
  'bg-tonal text-tonal-foreground hover:bg-primary hover:text-primary-foreground size-11 rounded-full p-0 shadow-md active:rounded-full'

import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'cva'

import { cn } from '@/utils'

const badgeVariants = cva({
  base: [
    'inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap',
    '[&>svg]:pointer-events-none [&>svg]:size-3.5'
  ],
  variants: {
    variant: {
      default: 'bg-tonal text-tonal-foreground',
      secondary: 'bg-muted text-foreground',
      destructive: 'bg-destructive/10 text-destructive',
      success: 'bg-success/10 text-success',
      warning: 'bg-warning/10 text-warning',
      outline: 'border-border text-foreground border'
    }
  },
  defaultVariants: {
    variant: 'default'
  }
})

type BadgeProps = React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & {
    asChild?: boolean
  }

const Badge = (props: BadgeProps) => {
  const { className, variant, asChild = false, ...rest } = props
  const Comp = asChild ? Slot : 'span'

  return <Comp data-slot='badge' className={cn(badgeVariants({ variant }), className)} {...rest} />
}

export { Badge, badgeVariants }

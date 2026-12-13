import type { VariantProps } from 'cva'

import { Slot } from '@radix-ui/react-slot'
import { cva } from 'cva'

import { cn } from '@/utils'

const buttonVariants = cva({
  base: [
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[1.75rem] text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,border-radius] duration-200 select-none active:rounded-xl',
    'focus-visible:outline-primary outline-offset-2 focus-visible:outline-2',
    'aria-invalid:border-destructive',
    'disabled:pointer-events-none disabled:opacity-50',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
    "[&_svg:not([class*='size-'])]:size-4"
  ],
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground hover:bg-primary/90',
      destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
      outline: 'border-input text-primary hover:bg-primary/8 border bg-transparent',
      secondary: 'bg-tonal text-tonal-foreground hover:bg-tonal/80',
      ghost: 'text-muted-foreground hover:bg-muted hover:text-foreground',
      link: 'text-primary underline-offset-4 hover:underline'
    },
    size: {
      default: 'h-11 px-5',
      sm: 'h-9 gap-1.5 px-3.5',
      lg: 'h-12 px-6 text-base',
      icon: 'size-10 p-0',
      'icon-sm': 'size-8 p-0',
      'icon-lg': 'size-11 p-0'
    }
  },
  defaultVariants: {
    variant: 'default',
    size: 'default'
  }
})

type ButtonProps = React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }

const Button = (props: ButtonProps) => {
  const { className, variant, size, type = 'button', asChild = false, children, ...rest } = props

  if (asChild) {
    return (
      <Slot
        data-slot='button'
        className={cn(buttonVariants({ variant, size, className }))}
        {...rest}
      >
        {children}
      </Slot>
    )
  }

  return (
    <button
      data-slot='button'
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...rest}
    >
      {children}
    </button>
  )
}

export { Button, buttonVariants }

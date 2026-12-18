import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/utils'

export type ToolbarButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  ref?: React.Ref<HTMLButtonElement>
  isActive?: boolean
  tooltip?: string
  shortcut?: string
  icon?: React.ReactNode
}

export const ToolbarButton = (props: ToolbarButtonProps) => {
  const {
    ref,
    isActive = false,
    tooltip,
    shortcut,
    icon,
    children,
    className,
    disabled,
    ...rest
  } = props

  const button = (
    <button
      ref={ref}
      type='button'
      disabled={disabled}
      className={cn(
        'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-sm font-medium transition-colors select-none',
        'focus-visible:ring-ring focus-visible:ring-1 focus-visible:outline-hidden',
        'disabled:pointer-events-none disabled:opacity-40',
        isActive
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:bg-primary/10 hover:text-foreground',
        className
      )}
      {...rest}
    >
      {icon ?? children}
    </button>
  )

  if (!tooltip) {
    return button
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent
        side='bottom'
        sideOffset={6}
        className='flex items-center gap-1.5 px-2 py-1 text-xs'
      >
        <span>{tooltip}</span>
        {shortcut && (
          <kbd className='border-border/40 bg-muted/60 text-muted-foreground rounded-md border px-1 py-0.5 text-xs'>
            {shortcut}
          </kbd>
        )}
      </TooltipContent>
    </Tooltip>
  )
}

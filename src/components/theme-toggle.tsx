'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

import { iconButtonClass } from '@/components/section'
import { cn } from '@/lib/utils'

const options = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'dark', label: 'Dark', icon: Moon }
] as const

type ThemeToggleProps = {
  className?: string
  /** 'segmented' shows all three modes; 'icon' is a single light/dark cycle button */
  variant?: 'segmented' | 'icon'
}

const ThemeToggle = ({ className, variant = 'segmented' }: ThemeToggleProps) => {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (variant === 'icon') {
    // Icons swap through the `dark` class, which avoids a hydration mismatch.
    return (
      <button
        type='button'
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        aria-label='Toggle theme'
        title='Toggle theme'
        className={cn(iconButtonClass, className)}
      >
        <Moon className='size-5 dark:hidden' />
        <Sun className='hidden size-5 dark:block' />
      </button>
    )
  }

  return (
    <div
      role='group'
      aria-label='Theme'
      className={cn('border-border bg-card inline-flex rounded-full border p-1', className)}
    >
      {options.map(({ value, label, icon: Icon }) => {
        const active = mounted && theme === value
        return (
          <button
            key={value}
            type='button'
            onClick={() => setTheme(value)}
            aria-label={`${label} theme`}
            aria-pressed={active}
            title={label}
            className={cn(
              'flex h-9 min-w-11 flex-1 cursor-pointer items-center justify-center rounded-full transition-colors',
              active
                ? 'bg-tonal text-tonal-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <Icon className='size-4' />
          </button>
        )
      })}
    </div>
  )
}

export default ThemeToggle

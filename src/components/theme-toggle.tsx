'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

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
    // The `dark` class moves the switch, which avoids a hydration mismatch.
    return (
      <button
        type='button'
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        aria-label='Toggle theme'
        title='Toggle theme'
        className={cn('theme-switch mx-2', className)}
      >
        <span>
          <Sun className='dark:hidden' />
          <Moon className='hidden dark:block' />
        </span>
      </button>
    )
  }

  return (
    <div
      role='group'
      aria-label='Theme'
      className={cn('inline-flex gap-0.5 overflow-hidden rounded-full', className)}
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
              'flex h-11 min-w-14 flex-1 cursor-pointer items-center justify-center transition-[background-color,color,border-radius] duration-200 focus-visible:-outline-offset-4',
              active
                ? 'bg-primary text-primary-foreground rounded-3xl'
                : 'bg-tonal text-tonal-foreground hover:bg-tonal/70 rounded-md'
            )}
          >
            <Icon className='size-5' />
          </button>
        )
      })}
    </div>
  )
}

export default ThemeToggle

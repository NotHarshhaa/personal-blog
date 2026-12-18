'use client'

import { useRouter } from 'next/navigation'
import { useTheme } from 'next-themes'
import { useEffect, useRef, useState } from 'react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui'
import { OPEN_SHORTCUTS_EVENT } from '@/lib/keyboard-shortcuts'

/** Pressed after G */
const PAGES: Partial<Record<string, { href: string; label: string }>> = {
  h: { href: '/', label: 'Home' },
  a: { href: '/posts', label: 'All articles' },
  s: { href: '/snippets', label: 'Snippets' },
  r: { href: '/roadmaps', label: 'Roadmaps' },
  b: { href: '/bookmarks', label: 'Bookmarks' },
  n: { href: '/newsletter', label: 'Newsletter' }
}

const GROUPS = [
  {
    title: 'General',
    items: [
      { keys: ['/'], label: 'Search' },
      { keys: ['T'], label: 'Switch between light and dark' },
      { keys: ['?'], label: 'Show this list' }
    ]
  },
  {
    title: 'Go to',
    items: Object.entries(PAGES).flatMap(([key, page]) =>
      page ? [{ keys: ['G', key.toUpperCase()], label: page.label }] : []
    )
  }
]

const SEQUENCE_TIMEOUT_MS = 1000

/** Typing in a field, or using an open menu or dialog, must not trigger shortcuts. */
const isBusy = (target: EventTarget | null) =>
  (target instanceof HTMLElement &&
    (target.isContentEditable || target.closest('input, textarea, select') !== null)) ||
  document.querySelector(
    '[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]'
  ) !== null

type KeyboardShortcutsProps = {
  onOpenSearch: () => void
}

const KeyboardShortcuts = ({ onOpenSearch }: KeyboardShortcutsProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const lastGRef = useRef(Number.NEGATIVE_INFINITY)
  const router = useRouter()
  const { resolvedTheme, setTheme } = useTheme()

  useEffect(() => {
    const open = () => setIsOpen(true)
    globalThis.addEventListener(OPEN_SHORTCUTS_EVENT, open)
    return () => globalThis.removeEventListener(OPEN_SHORTCUTS_EVENT, open)
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.defaultPrevented) return
      if (isBusy(e.target)) return

      const key = e.key.toLowerCase()
      const followsG = e.timeStamp - lastGRef.current < SEQUENCE_TIMEOUT_MS
      lastGRef.current = Number.NEGATIVE_INFINITY

      const page = followsG ? PAGES[key] : undefined
      if (page) {
        e.preventDefault()
        router.push(page.href)
        return
      }

      switch (key) {
        case 'g': {
          lastGRef.current = e.timeStamp
          break
        }
        case '/': {
          onOpenSearch()
          break
        }
        case '?': {
          setIsOpen(true)
          break
        }
        case 't': {
          setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
          break
        }
        default: {
          return
        }
      }
      e.preventDefault()
    }

    globalThis.addEventListener('keydown', handleKeyDown)
    return () => globalThis.removeEventListener('keydown', handleKeyDown)
  }, [onOpenSearch, resolvedTheme, router, setTheme])

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className='max-h-[85dvh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>
            For two-key shortcuts, press the keys one after the other.
          </DialogDescription>
        </DialogHeader>
        {GROUPS.map((group) => (
          <section key={group.title}>
            <h3 className='text-primary mb-1 text-sm font-medium'>{group.title}</h3>
            <dl className='divide-border divide-y'>
              {group.items.map((item) => (
                <div key={item.label} className='flex items-center justify-between gap-4 py-2'>
                  <dt>{item.label}</dt>
                  <dd className='flex shrink-0 gap-1'>
                    {item.keys.map((key) => (
                      <kbd
                        key={key}
                        className='bg-muted min-w-7 rounded-md px-2 py-0.5 text-center font-sans text-sm'
                      >
                        {key}
                      </kbd>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </DialogContent>
    </Dialog>
  )
}

export default KeyboardShortcuts

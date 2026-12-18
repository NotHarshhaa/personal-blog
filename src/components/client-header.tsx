'use client'

import type { Session } from 'next-auth'

import { Bell, Menu as MenuIcon, Search, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { buttonVariants } from '@/components/ui'
import { SITE_NAME } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { formatPostDate } from '@/utils/format-post-date'

import CommandMenu from './command-menu'
import KeyboardShortcuts from './keyboard-shortcuts'
import Menu from './menu'
import NewPostButton from './new-post-button.lazy'
import { iconButtonClass } from './section'
import ThemeToggle from './theme-toggle'

const NAV_ITEMS = [
  { href: '/', label: 'Posts', match: (p: string) => p === '/' || p.startsWith('/posts') },
  { href: '/snippets', label: 'Snippets', match: (p: string) => p.startsWith('/snippets') },
  { href: '/roadmaps', label: 'Roadmaps', match: (p: string) => p.startsWith('/roadmaps') },
  { href: '/bookmarks', label: 'Bookmarks', match: (p: string) => p.startsWith('/bookmarks') },
  { href: '/newsletter', label: 'Newsletter', match: (p: string) => p.startsWith('/newsletter') }
]

type Props = {
  user: Session['user'] | null
}

type SearchPost = {
  id: string
  title: string
  description: string | null
  createdAt: string
  tags?: string[]
  user: {
    id: string
    name: string
    image: string
  }
  likes: Array<{ id: string }>
}

const ClientHeader = ({ user }: Props) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isCommandOpen, setIsCommandOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [results, setResults] = useState<SearchPost[]>([])
  const [loading, setLoading] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<
    Array<{
      id: string
      postId: string
      title: string
      description: string
      createdAt: string
    }>
  >([])
  const [readIds, setReadIds] = useState<string[]>([])
  const searchRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const pathname = usePathname()
  const notificationsRef = useRef<HTMLDivElement>(null)
  const notificationButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    try {
      const stored = globalThis.localStorage.getItem('read_notifications_v1')
      if (stored) {
        const parsed = JSON.parse(stored) as unknown
        if (Array.isArray(parsed)) {
          setReadIds(parsed.filter((item): item is string => typeof item === 'string'))
        }
      }
    } catch {
      // Ignore storage error
    }

    fetch('/api/notifications')
      .then((res) => (res.ok ? res.json() : { notifications: [] }))
      .then(
        (data: {
          notifications?: Array<{
            id: string
            postId: string
            title: string
            description: string
            createdAt: string
          }>
        }) => {
          if (Array.isArray(data.notifications)) {
            setNotifications(data.notifications)
          }
        }
      )
      .catch(() => {
        // Ignore network error
      })
  }, [])

  useEffect(() => {
    if (!isMobileMenuOpen) {
      setSearch('')
      setResults([])
      setShowDropdown(false)
    }
  }, [isMobileMenuOpen])

  useEffect(() => {
    setIsMobileMenuOpen(false)
    setShowNotifications(false)
  }, [pathname])

  useEffect(() => {
    if (!isMobileMenuOpen) return
    document.body.style.overflow = 'hidden'
    const handleResize = () => {
      if (globalThis.innerWidth >= 1024) {
        setIsMobileMenuOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false)
    }
    globalThis.addEventListener('resize', handleResize)
    globalThis.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = ''
      globalThis.removeEventListener('resize', handleResize)
      globalThis.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMobileMenuOpen])

  useEffect(() => {
    const query = search.trim()
    if (query.length === 0) {
      setResults([])
      setShowDropdown(false)
      setLoading(false)
      return
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => {
      setLoading(true)
      fetch(`/api/posts/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        .then((res) => {
          if (!res.ok) throw new Error('Search request failed')
          return res.json()
        })
        .then((data: { posts: SearchPost[] }) => {
          const normalizedQuery = query.toLowerCase()
          const filtered = data.posts.filter(
            (post) =>
              post.title.toLowerCase().includes(normalizedQuery) ||
              (post.description?.toLowerCase().includes(normalizedQuery) ?? false) ||
              post.tags?.some((tag) => tag.toLowerCase().includes(normalizedQuery))
          )
          setResults(filtered)
          setShowDropdown(true)
        })
        .catch((error: unknown) => {
          if (error instanceof Error && error.name === 'AbortError') return
          setResults([])
          setShowDropdown(true)
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false)
        })
    }, 300)

    return () => {
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [search])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    if (showDropdown) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [showDropdown])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        notificationsRef.current &&
        notificationButtonRef.current &&
        !notificationsRef.current.contains(e.target as Node) &&
        !notificationButtonRef.current.contains(e.target as Node)
      ) {
        setShowNotifications(false)
      }
    }
    if (showNotifications) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showNotifications])

  const handleToggleRead = (notifId: string) => {
    setReadIds((prev) => {
      const next = prev.includes(notifId) ? prev.filter((id) => id !== notifId) : [...prev, notifId]
      try {
        globalThis.localStorage.setItem('read_notifications_v1', JSON.stringify(next))
      } catch {
        // Ignore storage error
      }
      return next
    })
  }

  const handleClearAll = () => {
    const allIds = notifications.map((n) => n.id)
    setReadIds(allIds)
    try {
      globalThis.localStorage.setItem('read_notifications_v1', JSON.stringify(allIds))
    } catch {
      // Ignore storage error
    }
  }

  const handleNotificationClick = (notifId: string, postId: string) => {
    if (!readIds.includes(notifId)) {
      handleToggleRead(notifId)
    }
    router.push(`/posts/${postId}`)
    setShowNotifications(false)
    setIsMobileMenuOpen(false)
  }

  const unread = notifications.filter((n) => !readIds.includes(n.id)).length

  const notificationsList =
    notifications.length === 0 ? (
      <p className='text-muted-foreground px-4 py-8 text-center text-sm'>No notifications yet</p>
    ) : (
      <ul className='divide-border divide-y'>
        {notifications.map((notif) => {
          const isRead = readIds.includes(notif.id)
          return (
            <li key={notif.id}>
              <button
                type='button'
                onClick={() => handleNotificationClick(notif.id, notif.postId)}
                className='hover:bg-muted flex w-full cursor-pointer gap-3 px-4 py-3 text-left transition-colors focus-visible:-outline-offset-2'
              >
                <span
                  aria-hidden
                  className={cn(
                    'mt-1.5 size-2 shrink-0 rounded-full',
                    isRead ? 'bg-transparent' : 'bg-primary'
                  )}
                />
                <span className='min-w-0 flex-1'>
                  <span
                    className={cn(
                      'line-clamp-2 text-sm',
                      isRead ? 'text-muted-foreground' : 'font-medium'
                    )}
                  >
                    {notif.title}
                  </span>
                  <span className='text-muted-foreground mt-0.5 line-clamp-2 text-sm'>
                    {notif.description}
                  </span>
                  <span className='text-muted-foreground mt-1 block text-xs'>
                    {formatPostDate(notif.createdAt, { relative: true })}
                    {!isRead && <span className='sr-only'> (unread)</span>}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    )

  const notificationsPanel = (
    <div className='border-border bg-popover overflow-hidden rounded-2xl border lg:shadow-lg'>
      <div className='border-border flex min-h-12 items-center justify-between gap-3 border-b px-4 py-2'>
        <h2 className='text-base font-semibold'>Notifications</h2>
        {unread > 0 ? (
          <button
            type='button'
            onClick={handleClearAll}
            className='text-primary cursor-pointer text-sm font-medium hover:underline'
          >
            Mark all as read
          </button>
        ) : (
          <span className='text-muted-foreground text-sm'>All caught up</span>
        )}
      </div>
      <div className='max-h-80 overflow-y-auto overscroll-contain'>{notificationsList}</div>
      {notifications.length > 0 && (
        <p className='border-border text-muted-foreground border-t px-4 py-2 text-sm'>
          {notifications.length} total{unread > 0 && `, ${unread} new`}
        </p>
      )}
    </div>
  )

  const handleSearchResultSelect = (postId: string) => {
    setIsMobileMenuOpen(false)
    setShowDropdown(false)
    setSearch('')
    router.push(`/posts/${postId}`)
  }

  const searchField = (
    <div className='relative'>
      <div className='search-bar'>
        <span aria-hidden>
          <Search />
        </span>
        <input
          ref={searchRef}
          type='text'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder='Search posts'
          aria-label='Search posts'
          onFocus={() => search && setShowDropdown(true)}
        />
      </div>
      {showDropdown && (
        <div className='bg-popover absolute inset-x-0 z-50 mt-2 max-h-80 overflow-auto overscroll-contain rounded-2xl shadow-lg'>
          {loading && (
            <p className='text-muted-foreground p-4 text-center text-sm'>Searching posts...</p>
          )}
          {!loading && results.length === 0 && (
            <p className='text-muted-foreground p-4 text-center text-sm'>No results found.</p>
          )}
          {!loading && results.length > 0 && (
            <ul className='divide-border divide-y'>
              {results.map((post) => (
                <li key={post.id}>
                  <button
                    type='button'
                    className='hover:bg-muted block w-full cursor-pointer px-4 py-3 text-left'
                    // Runs before the outside-click handler closes the list
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={() => handleSearchResultSelect(post.id)}
                  >
                    <span className='block font-medium'>{post.title}</span>
                    <span className='text-muted-foreground mt-0.5 line-clamp-2 text-sm'>
                      {post.description}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )

  const menuUser = user
    ? {
        ...user,
        emailVerified: null,
        createdAt: new Date(user.createdAt),
        updatedAt: new Date(user.updatedAt)
      }
    : null
  const isAdmin = user?.role === 'admin'

  return (
    <header className='bg-background sticky top-0 z-40 w-full'>
      <div className='site-shell flex h-16 items-center justify-between gap-3'>
        <Link
          href='/'
          className='font-heading flex min-w-0 items-center gap-2.5 font-semibold tracking-tight sm:text-lg'
        >
          <Image src='/logo.svg' alt='' width={28} height={28} className='size-7 shrink-0' />
          <span className='line-clamp-2 leading-tight'>{SITE_NAME}</span>
        </Link>

        <nav className='hidden shrink-0 lg:block' aria-label='Main'>
          <ul className='flex items-center'>
            {NAV_ITEMS.map((item) => {
              const isActive = item.match(pathname)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-10 items-center rounded-full px-3.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-tonal text-tonal-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className='flex shrink-0 items-center'>
          <button
            type='button'
            onClick={() => setIsCommandOpen(true)}
            className='bg-tonal text-tonal-foreground hover:bg-tonal/70 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-full text-sm font-medium transition-[background-color,border-radius] duration-200 active:rounded-xl xl:w-40 xl:justify-start xl:px-4'
            aria-label='Search articles and run commands'
            title='Search (Ctrl K)'
          >
            <Search className='size-5' />
            <span className='max-xl:hidden'>Search</span>
          </button>

          <div className='relative hidden lg:block'>
            <button
              ref={notificationButtonRef}
              type='button'
              onClick={() => setShowNotifications(!showNotifications)}
              className={cn(iconButtonClass, showNotifications && 'bg-muted text-foreground')}
              aria-label={unread > 0 ? `Notifications, ${unread} new` : 'Notifications'}
              aria-expanded={showNotifications}
              title='Notifications'
            >
              <Bell className='size-5' />
              {unread > 0 && (
                <span className='bg-primary ring-background absolute top-2.5 right-2.5 size-2.5 rounded-full ring-2' />
              )}
            </button>

            {showNotifications && (
              <div ref={notificationsRef} className='absolute right-0 z-50 mt-2 w-96'>
                {notificationsPanel}
              </div>
            )}
          </div>

          <ThemeToggle variant='icon' />

          {isAdmin && <NewPostButton compact />}

          <div className={cn('ml-1.5', !user && 'max-sm:hidden')}>
            <Menu user={menuUser} />
          </div>

          <button
            type='button'
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={cn(iconButtonClass, '-mr-2 lg:hidden')}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls='mobile-menu'
          >
            {isMobileMenuOpen ? <X className='size-5' /> : <MenuIcon className='size-5' />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          id='mobile-menu'
          className='bg-background absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain lg:hidden'
        >
          <div className='site-shell space-y-6 py-5'>
            {searchField}

            <nav aria-label='Mobile'>
              <ul className='group-list'>
                {NAV_ITEMS.map((item) => {
                  const isActive = item.match(pathname)
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                          'hover:bg-muted flex min-h-13 items-center px-4 text-lg font-medium focus-visible:-outline-offset-2',
                          isActive && 'text-primary'
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>

            {!user && (
              <Link
                href={`/login?redirect=${encodeURIComponent(pathname)}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className={buttonVariants({ className: 'w-full sm:hidden' })}
              >
                Log in
              </Link>
            )}

            <div className='flex items-center justify-between gap-3'>
              <span className='font-semibold'>Theme</span>
              <ThemeToggle />
            </div>

            {notificationsPanel}
          </div>
        </div>
      )}

      <KeyboardShortcuts onOpenSearch={() => setIsCommandOpen(true)} />
      <CommandMenu
        open={isCommandOpen}
        onOpenChange={setIsCommandOpen}
        userRole={user?.role}
        isLoggedIn={!!user}
      />
    </header>
  )
}

export default ClientHeader

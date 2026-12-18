'use client'

import { List } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui'
import { useArticleProgress } from '@/hooks/use-article-progress'
import { cn } from '@/utils'

import { floatingButtonClass } from './section'

/** Distance from the top of the window, just below the sticky header */
const READING_LINE = 160

type Heading = {
  id: string
  text: string
  level: number
}

/** KaTeX repeats every formula as hidden MathML, which must not end up in the list. */
const getVisibleText = (heading: Element) => {
  const copy = heading.cloneNode(true) as Element
  for (const hidden of copy.querySelectorAll('.katex-mathml')) hidden.remove()
  return copy.textContent.trim()
}

type TableOfContentsProps = {
  content: string
  /** Reading time of the whole article */
  minutes: number
  className?: string
}

export const TableOfContents = ({ content, minutes, className }: TableOfContentsProps) => {
  const progress = useArticleProgress()
  const minutesLeft = Math.ceil(minutes * (1 - progress))
  const [headings, setHeadings] = useState<Heading[]>([])
  const [activeId, setActiveId] = useState<string>('')
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const activeHeadingIdRef = useRef(activeId)

  useEffect(() => {
    activeHeadingIdRef.current = activeId
  }, [activeId])

  useEffect(() => {
    let retryTimer: ReturnType<typeof setTimeout> | undefined

    const extractHeadings = () => {
      const contentElement = document.querySelector('.prose')
      if (!contentElement) {
        retryTimer = setTimeout(extractHeadings, 100)
        return
      }

      const headingElements = contentElement.querySelectorAll('h2, h3, h4')

      const extractedHeadings: Heading[] = []
      for (const heading of headingElements) {
        const text = heading.textContent || ''
        if (!text.trim()) continue

        const level = Number.parseInt(heading.tagName.charAt(1))
        let id = heading.id

        if (!id) {
          id =
            text
              .toLowerCase()
              .replaceAll(/[^a-z0-9]+/g, '-')
              .replaceAll(/^-|-$/g, '')
              .slice(0, 50) || 'section'

          let uniqueId = id
          let counter = 1
          // CSS.escape keeps selector parsing valid for ids that start with
          // a digit (e.g. headings like "1. Weight Compression")
          while (document.querySelector(`#${CSS.escape(uniqueId)}`)) {
            uniqueId = `${id}-${counter}`
            counter++
          }
          id = uniqueId
          heading.id = id
        }

        extractedHeadings.push({ id, text: getVisibleText(heading), level })
      }

      setHeadings(extractedHeadings)
      if (
        extractedHeadings.length > 0 &&
        !extractedHeadings.some((heading) => heading.id === activeHeadingIdRef.current) &&
        extractedHeadings[0]?.id
      ) {
        setActiveId(extractedHeadings[0].id)
      }
    }

    extractHeadings()

    const observer = new MutationObserver(extractHeadings)
    const contentElement = document.querySelector('.prose')
    if (contentElement) {
      observer.observe(contentElement, { childList: true, subtree: true })
    }

    return () => {
      observer.disconnect()
      if (retryTimer) clearTimeout(retryTimer)
    }
  }, [content])

  useEffect(() => {
    if (headings.length === 0) return

    // The current section is the last heading above the reading line, so it
    // stays right after jumps, reloads and fast scrolling.
    let frame = 0

    const updateActive = () => {
      frame = 0
      let current = headings[0]?.id ?? ''
      for (const heading of headings) {
        const element = document.querySelector(`#${CSS.escape(heading.id)}`)
        if (!element || element.getBoundingClientRect().top > READING_LINE) break
        current = heading.id
      }
      setActiveId(current)
    }

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(updateActive)
    }

    updateActive()
    globalThis.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      globalThis.removeEventListener('scroll', onScroll)
      if (frame !== 0) cancelAnimationFrame(frame)
    }
  }, [headings])

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    const element = document.querySelector(`#${CSS.escape(id)}`)
    if (element) {
      const offset = 90
      const elementPosition = element.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - offset

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      })

      setActiveId(id)
      setIsMobileOpen(false)
    }
  }

  // Keep the active entry visible in the sidebar. Only the sidebar scrolls:
  // scrollIntoView would also move the page itself.
  const sidebarRef = useRef<HTMLElement | null>(null)
  const activeItemRef = useRef<HTMLAnchorElement | null>(null)

  useEffect(() => {
    const sidebar = sidebarRef.current
    const item = activeItemRef.current
    if (!sidebar || !item || !sidebar.contains(item)) return

    const sidebarBox = sidebar.getBoundingClientRect()
    const itemBox = item.getBoundingClientRect()
    if (itemBox.top < sidebarBox.top) {
      sidebar.scrollTop -= sidebarBox.top - itemBox.top
    } else if (itemBox.bottom > sidebarBox.bottom) {
      sidebar.scrollTop += itemBox.bottom - sidebarBox.bottom
    }
  }, [activeId])

  if (headings.length === 0) return null

  const renderTocItems = () => (
    <nav aria-label='Table of contents'>
      <ul className='border-border border-l'>
        {headings.map((heading) => {
          const isActive = activeId === heading.id

          return (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                ref={isActive ? activeItemRef : undefined}
                onClick={(e) => handleClick(e, heading.id)}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  '-ml-px block border-l-2 py-1.5 pr-2 text-sm leading-snug break-words transition-colors',
                  heading.level > 2 ? 'pl-7' : 'pl-4',
                  isActive
                    ? 'border-primary text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground border-transparent'
                )}
              >
                {heading.text}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )

  return (
    <>
      <aside
        ref={sidebarRef}
        className={cn(
          'sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain lg:block',
          className
        )}
      >
        <p className='mb-3 flex items-baseline justify-between gap-2 font-semibold'>
          On this page
          <span className='text-muted-foreground text-sm font-normal tabular-nums'>
            {minutesLeft > 0 ? `${minutesLeft} min left` : 'Finished'}
          </span>
        </p>
        {renderTocItems()}
      </aside>

      <div className='fixed right-4 bottom-18 z-30 sm:right-6 sm:bottom-20 lg:hidden'>
        <Dialog open={isMobileOpen} onOpenChange={setIsMobileOpen}>
          <DialogTrigger asChild>
            <Button
              variant='secondary'
              className={floatingButtonClass}
              aria-label='Open table of contents'
            >
              <List className='size-5' />
            </Button>
          </DialogTrigger>
          <DialogContent className='flex max-h-[85dvh] flex-col sm:max-w-md'>
            <DialogHeader>
              <DialogTitle>On this page</DialogTitle>
            </DialogHeader>
            <div className='-mr-3 min-h-0 overflow-y-auto overscroll-contain pr-3'>
              {renderTocItems()}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  )
}

export default TableOfContents

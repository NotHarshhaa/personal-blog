'use client'

import { SiFacebook, SiX } from '@icons-pack/react-simple-icons'
import { Link as LinkIcon, Share2 } from 'lucide-react'

import { iconButtonClass } from '@/components/section'
import { SITE_URL } from '@/lib/constants'
import { cn } from '@/utils'
import { copyUrl } from '@/utils/copy-url'

/** Simple Icons no longer ships the LinkedIn mark */
const LinkedInIcon = ({ className }: { className?: string }) => (
  <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden className={className}>
    <path d='M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.55V9h3.57v11.45ZM22.22 0H1.77C.8 0 0 .78 0 1.73v20.54C0 23.23.8 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .78 23.2 0 22.22 0Z' />
  </svg>
)

type ShareButtonsProps = {
  title: string
  description?: string
  postId: string
  className?: string
}

const ShareButtons = ({ title, description, postId, className }: ShareButtonsProps) => {
  const postUrl = `${SITE_URL}/posts/${postId}`
  const encodedTitle = encodeURIComponent(title)
  const encodedUrl = encodeURIComponent(postUrl)

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
  }

  const handleShare = async () => {
    const share = Reflect.get(navigator, 'share')
    if (typeof share === 'function') {
      try {
        await share.call(navigator, {
          title,
          text: description,
          url: postUrl
        })
      } catch (error) {
        // User cancelled or error occurred
        if ((error as Error).name !== 'AbortError') {
          console.error('Error sharing:', error)
        }
      }
    } else {
      // Fallback to copy
      await copyUrl(postUrl)
    }
  }

  const handleCopy = async () => {
    await copyUrl(postUrl)
  }

  const networks = [
    { href: shareLinks.twitter, label: 'Share on X', icon: SiX },
    { href: shareLinks.linkedin, label: 'Share on LinkedIn', icon: LinkedInIcon },
    { href: shareLinks.facebook, label: 'Share on Facebook', icon: SiFacebook }
  ]

  return (
    <div className={cn('flex items-center', className)}>
      <button
        type='button'
        onClick={handleShare}
        className={iconButtonClass}
        aria-label='Share post'
        title='Share'
      >
        <Share2 className='size-5' />
      </button>
      <button
        type='button'
        onClick={handleCopy}
        className={iconButtonClass}
        aria-label='Copy link'
        title='Copy link'
      >
        <LinkIcon className='size-5' />
      </button>
      {networks.map(({ href, label, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target='_blank'
          rel='noopener noreferrer'
          className={iconButtonClass}
          aria-label={label}
          title={label}
        >
          <Icon className='size-4.5' />
        </a>
      ))}
    </div>
  )
}

export default ShareButtons

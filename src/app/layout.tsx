import type { Metadata, Viewport } from 'next'

import '@/styles/globals.css'

import { GeistMono } from 'geist/font/mono'
import { Google_Sans_Flex, Instrument_Sans, Space_Grotesk } from 'next/font/google'

import Footer from '@/components/footer'
import Header from '@/components/header'
import ScrollToTop from '@/components/scroll-to-top'
import { Toaster } from '@/components/ui/toaster'
import { env } from '@/env'
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_TITLE, SITE_URL } from '@/lib/constants'
import { cn } from '@/utils'

import Providers from './providers'

const googleSans = Google_Sans_Flex({
  subsets: ['latin'],
  axes: ['ROND'],
  variable: '--font-google-sans',
  display: 'swap'
})

/** These two are only for articles that use them through the editor's font menu. */
const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument-sans',
  display: 'swap',
  preload: false
})

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
  preload: false
})

type RootLayoutProps = {
  children: React.ReactNode
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_TITLE}`
  },
  description: SITE_DESCRIPTION,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1
    }
  },
  manifest: '/favicon/site.webmanifest',
  twitter: {
    title: SITE_NAME,
    card: 'summary_large_image',
    site: '@NotHarshhaa',
    creator: '@NotHarshhaa',
    images: [
      {
        url: '/images/cover.png',
        width: 1280,
        height: 832,
        alt: SITE_DESCRIPTION
      }
    ]
  },
  alternates: {
    // Relative to the page being viewed, so each page is its own canonical URL
    canonical: './',
    types: {
      'application/rss+xml': [
        { url: '/feed.xml', title: `${SITE_TITLE} RSS Feed` },
        { url: '/snippets/feed.xml', title: `${SITE_TITLE} Snippet Vault RSS Feed` }
      ]
    }
  },
  keywords: [...SITE_KEYWORDS],
  creator: 'Harshhaa Vardhan Reddy',
  authors: [{ name: 'Harshhaa Vardhan Reddy', url: SITE_URL }],
  category: 'Technology',
  openGraph: {
    url: SITE_URL,
    type: 'website',
    title: SITE_TITLE,
    siteName: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: 'en-US',
    images: [
      {
        url: '/images/cover.png',
        width: 1280,
        height: 832,
        alt: SITE_DESCRIPTION,
        type: 'image/png'
      }
    ]
  },
  icons: {
    icon: '/favicon/favicon.ico',
    shortcut: '/favicon/favicon.ico',
    apple: [
      {
        url: '/favicon/apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png'
      }
    ],
    other: [
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '16x16',
        url: '/favicon/favicon-16x16.png'
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        url: '/favicon/favicon-32x32.png'
      }
    ]
  },
  verification: {
    google: env.GOOGLE_SITE_VERIFICATION,
    yandex: env.YANDEX_VERIFICATION,
    yahoo: env.YAHOO_VERIFICATION
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#e8f1f2' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1516' }
  ]
}

const RootLayout = (props: RootLayoutProps) => {
  const { children } = props

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    author: {
      '@type': 'Person',
      name: 'Harshhaa Vardhan Reddy',
      url: SITE_URL
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_TITLE,
      url: SITE_URL
    },
    inLanguage: 'en-US',
    isAccessibleForFree: true
  }

  return (
    <html
      lang='en-US'
      className={cn(
        'min-h-screen font-sans antialiased',
        googleSans.variable,
        instrumentSans.variable,
        spaceGrotesk.variable,
        GeistMono.variable
      )}
      suppressHydrationWarning
    >
      <head>
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className='font-sans antialiased'>
        <a href='#main-content' className='skip-link'>
          Skip to main content
        </a>
        <Providers>
          <Header />
          <main id='main-content' className='site-shell min-h-[calc(100vh-14rem)] pt-8 sm:pt-12'>
            {children}
          </main>
          <Toaster />
          <ScrollToTop />
          <Footer />
        </Providers>
      </body>
    </html>
  )
}

export default RootLayout

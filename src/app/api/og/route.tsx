import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

let fontsPromise: Promise<{ fontBold: Buffer; fontSemiBold: Buffer }> | null = null

const loadFonts = () => {
  fontsPromise ??= Promise.all([
    readFile(path.join(process.cwd(), 'src/assets/fonts/InstrumentSans-Bold.ttf')),
    readFile(path.join(process.cwd(), 'src/assets/fonts/InstrumentSans-SemiBold.ttf'))
  ]).then(([fontBold, fontSemiBold]) => ({ fontBold, fontSemiBold }))

  return fontsPromise
}

export const GET = async (req: Request) => {
  const { fontBold, fontSemiBold } = await loadFonts()
  const { searchParams } = new URL(req.url)
  const title = searchParams.get('title') ?? 'AI, Cloud & DevOps Space'
  const description = searchParams.get('description') ?? ''
  const tagsParam = searchParams.get('tags')
  const isDark = searchParams.get('theme') === 'dark'

  const tags = tagsParam
    ? tagsParam
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : ['AI Engineering', 'MCP & Agents', 'Cloud & DevOps']

  let titleFontSize = '58px'
  if (title.length > 65) {
    titleFontSize = '44px'
  } else if (title.length > 38) {
    titleFontSize = '50px'
  }

  // Same palette as the site (hex, because the image renderer has no CSS variables)
  const colors = isDark
    ? {
        background: '#0d1516',
        card: '#1b2425',
        border: '#3a494b',
        foreground: '#d9e5e6',
        muted: '#b8cacc',
        primary: '#7dd4de',
        primarySoft: '#2f4b4f'
      }
    : {
        background: '#e8f1f2',
        card: '#ffffff',
        border: '#c3d5d7',
        foreground: '#151d1e',
        muted: '#455557',
        primary: '#006972',
        primarySoft: '#c7e9ec'
      }

  return new ImageResponse(
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        padding: '36px',
        backgroundColor: colors.background,
        fontFamily: '"Instrument Sans", sans-serif'
      }}
    >
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px 56px',
          borderRadius: '36px',
          border: `2px solid ${colors.border}`,
          backgroundColor: colors.card
        }}
      >
        <div style={{ display: 'flex', gap: '12px' }}>
          {tags.slice(0, 4).map((tag) => (
            <div
              key={tag}
              style={{
                display: 'flex',
                padding: '8px 18px',
                borderRadius: '14px',
                backgroundColor: colors.primarySoft,
                color: colors.primary,
                fontSize: '22px',
                fontWeight: 600
              }}
            >
              {tag}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: titleFontSize,
              fontWeight: 700,
              lineHeight: 1.14,
              letterSpacing: '-0.025em',
              color: colors.foreground,
              maxHeight: '200px',
              overflow: 'hidden'
            }}
          >
            {title}
          </div>
          {description ? (
            <div
              style={{
                fontSize: '25px',
                fontWeight: 600,
                lineHeight: 1.4,
                color: colors.muted,
                marginTop: '20px',
                maxHeight: '70px',
                overflow: 'hidden'
              }}
            >
              {description}
            </div>
          ) : null}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '24px' }}>
          <span style={{ fontWeight: 700, color: colors.foreground }}>
            Harshhaa, AI, Cloud & DevOps Space
          </span>
          <span style={{ fontWeight: 600, color: colors.muted }}>blog.harshhaareddy.com</span>
        </div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: 'Instrument Sans',
          data: fontSemiBold,
          weight: 600,
          style: 'normal'
        },
        {
          name: 'Instrument Sans',
          data: fontBold,
          weight: 700,
          style: 'normal'
        }
      ]
    }
  )
}

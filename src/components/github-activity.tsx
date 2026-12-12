'use client'

import { ExternalLink } from 'lucide-react'

import { Frame } from '@/components/frame'
import { Section } from '@/components/section'
import { useGithubHeatmap } from '@/hooks/use-github-heatmap'
import { cn } from '@/utils'

const LEVEL_CLASSES = [
  'bg-muted',
  'bg-primary/25',
  'bg-primary/50',
  'bg-primary/75',
  'bg-primary'
] as const
const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec'
]

type GithubActivityProps = {
  username?: string
  className?: string
}

export const GithubActivity = ({ username = 'NotHarshhaa', className }: GithubActivityProps) => {
  const heatmap = useGithubHeatmap(username)

  const now = new Date()
  const monthLabels = Array.from(
    { length: 12 },
    (_, i) => MONTH_NAMES[(now.getMonth() + 1 + i) % 12]
  )

  return (
    <Section
      id='github'
      title='GitHub activity'
      description={
        heatmap.live
          ? `${heatmap.total.toLocaleString()} contributions in the last year`
          : 'Contributions in the last year'
      }
      action={
        <a
          href={`https://github.com/${username}`}
          target='_blank'
          rel='noopener noreferrer'
          className='text-primary inline-flex min-h-8 items-center gap-1.5 font-medium hover:underline'
        >
          @{username}
          <ExternalLink className='size-4' aria-hidden />
        </a>
      }
      className={className}
    >
      <Frame className='p-4 sm:p-5'>
        <div className='overflow-x-auto pb-2'>
          <div className='min-w-[760px]'>
            <div className='text-muted-foreground mb-2 flex justify-between pr-4 text-sm'>
              {monthLabels.map((m, i) => (
                <span key={`${m}-${i}`}>{m}</span>
              ))}
            </div>
            <div className='grid grid-flow-col grid-rows-7 gap-1'>
              {heatmap.cells.map((level, i) => (
                <span
                  key={i}
                  className={cn(
                    'aspect-square min-w-2.5 rounded-[3px]',
                    level !== null && LEVEL_CLASSES[level]
                  )}
                  title={level === null ? undefined : `Activity level ${level} of 4`}
                />
              ))}
            </div>
          </div>
        </div>
        <div className='text-muted-foreground mt-3 flex items-center justify-end gap-1.5 text-sm'>
          <span>Less</span>
          {LEVEL_CLASSES.map((levelClass) => (
            <span key={levelClass} className={cn('size-3 rounded-[3px]', levelClass)} />
          ))}
          <span>More</span>
        </div>
      </Frame>
    </Section>
  )
}

export default GithubActivity

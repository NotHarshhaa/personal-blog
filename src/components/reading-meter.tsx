import { cn } from '@/utils'

type ReadingMeterProps = {
  /** From 0 to 1 */
  progress: number
  className?: string
}

/** Thin bar that shows how much of an article has been read. */
const ReadingMeter = ({ progress, className }: ReadingMeterProps) => {
  const percent = Math.round(progress * 100)

  return (
    <div
      role='img'
      aria-label={`${percent}% read`}
      title={`${percent}% read`}
      className={cn('bg-muted h-1 overflow-hidden', className)}
    >
      <div className='bg-primary h-full rounded-r-full' style={{ width: `${percent}%` }} />
    </div>
  )
}

export default ReadingMeter

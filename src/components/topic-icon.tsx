import { CloudIcon, SparklesIcon, WrenchIcon } from 'lucide-react'

import { type Topic } from '@/lib/topics'
import { cn } from '@/lib/utils'

const ICONS = { ai: SparklesIcon, devops: CloudIcon, tools: WrenchIcon }

const TONES: Record<Topic, string> = {
  ai: 'bg-tertiary-container text-tertiary-container-foreground',
  devops: 'bg-primary-container text-primary-container-foreground',
  tools: 'bg-tonal text-tonal-foreground'
}

/** Topic icon on Material's cookie shape. */
const TopicIcon = ({ topic, className }: { topic: Topic; className?: string }) => {
  const Icon = ICONS[topic]
  return (
    <span
      aria-hidden
      className={cn(
        'shape-cookie flex size-11 shrink-0 items-center justify-center',
        TONES[topic],
        className
      )}
    >
      <Icon className='size-[45%]' />
    </span>
  )
}

export default TopicIcon

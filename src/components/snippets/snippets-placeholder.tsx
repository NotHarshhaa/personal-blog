import { Frame } from '@/components/frame'
import { Skeleton } from '@/components/ui/skeleton'
import { range } from '@/utils'

const SnippetsPlaceholder = () => (
  <div className='grid gap-4 lg:grid-cols-2'>
    {range(4).map((i) => (
      <Frame key={i} className='space-y-4 p-5'>
        <Skeleton className='h-6 w-2/3' />
        <Skeleton className='h-12 w-full' />
        <Skeleton className='h-32 w-full' />
      </Frame>
    ))}
  </div>
)

export default SnippetsPlaceholder

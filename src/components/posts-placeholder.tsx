import { Frame } from '@/components/frame'
import { Skeleton } from '@/components/ui/skeleton'
import { range } from '@/utils'

const PostsPlaceholder = ({ count = 6 }: { count?: number }) => (
  <div>
    <Skeleton className='h-11 w-full rounded-full' />
    <p className='sr-only'>Loading posts...</p>
    <div className='mt-6 grid gap-4 sm:grid-cols-2'>
      {range(count).map((i) => (
        <Frame key={i} className='space-y-3 p-5'>
          <Skeleton className='h-6 w-3/4' />
          <Skeleton className='h-12 w-full' />
          <Skeleton className='h-5 w-32' />
        </Frame>
      ))}
    </div>
  </div>
)

export default PostsPlaceholder

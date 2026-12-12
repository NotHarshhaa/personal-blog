'use client'

import { Loader2Icon, PenSquareIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAction } from 'next-safe-action/hooks'

import { createPostAction } from '@/actions/create-post-action'
import { iconButtonClass } from '@/components/section'
import { Button, toast } from '@/components/ui'
import { cn } from '@/lib/utils'

type NewPostButtonProps = {
  className?: string
  compact?: boolean
}

const NewPostButton = ({ className, compact = false }: NewPostButtonProps) => {
  const router = useRouter()
  const action = useAction(createPostAction, {
    onSuccess: ({ data }) => {
      if (!data?.postId) {
        toast.error('Failed to create new post')
        return
      }
      router.refresh()
      router.push(`/editor/${data.postId}`)
    },
    onError: ({ error }) => {
      toast.error(error.serverError)
    }
  })

  const newPost = async () => {
    await action.executeAsync({ title: 'Untitled post' })
  }

  if (compact) {
    return (
      <button
        type='button'
        className={cn(iconButtonClass, className)}
        onClick={newPost}
        disabled={action.isExecuting}
        aria-label='Write new post'
        title='Write new post'
      >
        {action.isExecuting ? (
          <Loader2Icon className='size-5 animate-spin' />
        ) : (
          <PenSquareIcon className='size-5' />
        )}
      </button>
    )
  }

  return (
    <Button className={className} onClick={newPost} disabled={action.isExecuting}>
      {action.isExecuting ? <Loader2Icon className='animate-spin' /> : <PenSquareIcon />}
      Write
    </Button>
  )
}

export default NewPostButton

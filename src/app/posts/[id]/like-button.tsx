'use client'

import type { Like, User } from '@/db/schema'

import { createId } from '@paralleldrive/cuid2'
import { Heart, Loader2Icon } from 'lucide-react'
import { useOptimisticAction } from 'next-safe-action/hooks'
import { useState } from 'react'

import { togglePostLikeAction } from '@/actions/toggle-post-like-action'
import { Button, toast } from '@/components/ui'
import { cn } from '@/utils'

type LikeButtonProps = {
  likes: Like[]
  likeCount: number
  user: User | null
  postId: string
}

const LikeButton = (props: LikeButtonProps) => {
  const { likes, likeCount, user, postId } = props
  const [isAnimating, setIsAnimating] = useState(false)
  const action = useOptimisticAction(togglePostLikeAction, {
    currentState: { likes, likeCount },
    updateFn: (state) => {
      if (!user) return state
      const existingLike = state.likes.find((like) => like.userId === user.id)

      if (existingLike) {
        return {
          likes: state.likes.filter((like) => like.id !== existingLike.id),
          likeCount: Math.max(0, state.likeCount - 1)
        }
      }

      return {
        likes: [
          ...state.likes,
          {
            id: createId(),
            userId: user.id,
            postId: postId
          }
        ],
        likeCount: state.likeCount + 1
      }
    },
    onError: ({ error }) => {
      toast.error(error.serverError ?? 'Failed to update like')
    }
  })

  const isUserLiked = action.optimisticState.likes.some((like) => like.userId === user?.id)
  const displayedLikeCount = action.optimisticState.likeCount

  const handleLike = async () => {
    setIsAnimating(true)
    await action.executeAsync({ postId })
    setTimeout(() => setIsAnimating(false), 400)
  }

  let tooltipLabel = 'Sign in to like'
  let ariaLabel = 'Sign in to like post'
  if (user) {
    tooltipLabel = isUserLiked ? 'Unlike' : 'Like'
    ariaLabel = isUserLiked ? 'Unlike post' : 'Like post'
  }

  return (
    <Button
      variant='outline'
      className={cn(isUserLiked && 'border-destructive/40 bg-destructive/10 text-destructive')}
      disabled={!user || action.isExecuting}
      onClick={handleLike}
      aria-pressed={isUserLiked}
      aria-label={`${ariaLabel}, ${displayedLikeCount.toLocaleString()} likes`}
      title={tooltipLabel}
    >
      {action.isExecuting ? (
        <Loader2Icon className='animate-spin' />
      ) : (
        <Heart
          className={cn(
            'transition-transform duration-200',
            isUserLiked && 'fill-current',
            isAnimating && 'scale-125'
          )}
        />
      )}
      <span className='tabular-nums' aria-live='polite'>
        {displayedLikeCount.toLocaleString()}
      </span>
    </Button>
  )
}

export default LikeButton

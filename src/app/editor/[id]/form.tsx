'use client'

import {
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  GlobeIcon,
  Loader2Icon,
  LockIcon,
  PlusIcon,
  XIcon
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAction } from 'next-safe-action/hooks'
import { type ChangeEvent, type KeyboardEvent, useEffect, useMemo, useState } from 'react'

import { updatePostAction } from '@/actions/update-post-action'
import Editor from '@/components/editor'
import { Frame, FrameBody } from '@/components/frame'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  toast
} from '@/components/ui'
import { type Post, Visibility } from '@/db/schema'
import { SITE_TOPICS } from '@/lib/constants'
import { cn } from '@/utils'
import { capitalize } from '@/utils/capitalize'

const hasMeaningfulContent = (html: string | null | undefined) => {
  if (!html) return false
  const text = html
    .replaceAll(/<[^>]*>?/g, ' ')
    .replaceAll('&nbsp;', ' ')
    .trim()
  return text.length > 0
}

const LivePreview = ({ content }: { content: string }) => (
  <div className='LivePreview mx-auto max-w-3xl p-5 sm:p-8'>
    <Editor
      options={{ content, editable: false }}
      showToolbar={false}
      showStats={false}
      showBubbleMenu={false}
    />
  </div>
)

type FormProps = {
  post: Post
  isAdmin?: boolean
}

const Form = (props: FormProps) => {
  const { post, isAdmin = true } = props
  const [title, setTitle] = useState(post.title)
  const [description, setDescription] = useState(post.description)
  const [banner, setBanner] = useState(post.banner ?? '')
  const [bannerError, setBannerError] = useState(false)
  const [content, setContent] = useState(post.content)
  const [tags, setTags] = useState<string[]>(post.tags)
  const [tagInput, setTagInput] = useState('')
  const [visibility, setVisibility] = useState<Visibility>(post.visibility as Visibility)
  const [isPublished, setIsPublished] = useState(post.published)
  const [savedSnapshot, setSavedSnapshot] = useState(() => ({
    title: post.title,
    description: post.description ?? '',
    banner: post.banner ?? '',
    content: post.content,
    tags: post.tags
  }))
  const [isOpen, setIsOpen] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [submittingAction, setSubmittingAction] = useState<
    'draft' | 'publish' | 'visibility' | null
  >(null)
  const router = useRouter()
  const action = useAction(updatePostAction, {
    onSuccess: ({ input }) => {
      if (input.visibility) {
        toast.success(`Visibility set to ${input.visibility}`)
        setIsOpen(false)
        router.refresh()
        return
      }
      const nextDescription = input.description === undefined ? description : input.description
      const nextBanner = input.banner === undefined ? banner : (input.banner ?? '')
      const nextContent = input.content === undefined ? content : input.content
      setSavedSnapshot({
        title: input.title ?? title,
        description: nextDescription ?? '',
        banner: nextBanner,
        content: nextContent,
        tags: input.tags ?? tags
      })
      // Only navigate away on the draft -> published transition for admins;
      // updating an already-live post (or Ctrl+S) must keep the author in the editor.
      if (isAdmin && input.published && !isPublished) {
        setIsPublished(true)
        toast.success('Post published')
        router.push(`/posts/${post.id}`)
        return
      }
      if (isAdmin && input.published !== undefined) {
        setIsPublished(input.published)
      }
      toast.success('Post saved')
      router.refresh()
    },
    onError: ({ error }) => {
      const validationErrorMessage =
        error.validationErrors?.title?.[0] ??
        error.validationErrors?.description?.[0] ??
        error.validationErrors?.banner?.[0] ??
        error.validationErrors?.content?.[0] ??
        error.validationErrors?.tags?.[0] ??
        (error.validationErrors ? Object.values(error.validationErrors).flat()[0] : undefined)

      toast.error(error.serverError ?? validationErrorMessage ?? 'An error occurred')
    }
  })

  const isDirty = useMemo(
    () =>
      title !== savedSnapshot.title ||
      (description ?? '') !== savedSnapshot.description ||
      banner.trim() !== savedSnapshot.banner ||
      content !== savedSnapshot.content ||
      JSON.stringify(tags) !== JSON.stringify(savedSnapshot.tags),
    [title, description, banner, content, tags, savedSnapshot]
  )

  const handleAddTag = (tagToAdd: string) => {
    const trimmed = tagToAdd.trim().replace(/^#/, '')
    if (!trimmed) return
    if (tags.some((t) => t.toLowerCase() === trimmed.toLowerCase())) return
    setTags((prev) => [...prev, trimmed])
    setTagInput('')
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove))
  }

  const handleTagInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      handleAddTag(tagInput)
    }
  }

  const handleUpdatePost = async (published = false) => {
    const trimmedTitle = title.trim()
    if (published && !trimmedTitle) {
      toast.error('Please enter a post title before publishing')
      return
    }
    if (published && !hasMeaningfulContent(content)) {
      toast.error('Write some content before publishing this post')
      return
    }
    if (trimmedTitle.length > 200) {
      toast.error('Post title cannot exceed 200 characters')
      return
    }

    setSubmittingAction(published ? 'publish' : 'draft')
    try {
      await action.executeAsync({
        postId: post.id,
        title: trimmedTitle || undefined,
        content,
        description,
        banner: banner.trim() || null,
        tags,
        ...(isAdmin ? { published } : {})
      })
    } finally {
      setSubmittingAction(null)
    }
  }

  const handleVisibilityChange = async () => {
    setSubmittingAction('visibility')
    try {
      await action.executeAsync({
        postId: post.id,
        visibility
      })
    } finally {
      setSubmittingAction(null)
    }
  }

  // Ctrl/Cmd + S saves in place (keeps current publish state)
  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (!action.isExecuting) {
          void handleUpdatePost(isPublished)
        }
      }
    }
    globalThis.addEventListener('keydown', handleKeyDown)
    return () => globalThis.removeEventListener('keydown', handleKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-bind only when executing state changes
  }, [action.isExecuting, isPublished, isAdmin, title, description, banner, content, tags])

  return (
    <div className='w-full'>
      <Frame>
        <FrameBody className='p-0 sm:p-0'>
          <div className='space-y-4 p-5 sm:p-6'>
            <div className='flex min-h-9 flex-wrap items-center justify-between gap-3'>
              <p className='flex items-center gap-3 text-sm'>
                <span
                  className={cn(
                    'rounded-lg px-2.5 py-1 font-medium',
                    isPublished
                      ? 'bg-tonal text-tonal-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {isPublished ? 'Published' : 'Draft'}
                </span>
                {isDirty && <span className='text-warning font-medium'>Unsaved changes</span>}
                {isPublished && (
                  <Link href={`/posts/${post.id}`} className='text-primary hover:underline'>
                    View post
                  </Link>
                )}
              </p>
              {isAdmin && isPublished && (
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                  <DialogTrigger asChild>
                    <Button variant='outline' size='sm' aria-label='Change post visibility'>
                      {visibility === Visibility.Public ? (
                        <GlobeIcon aria-hidden />
                      ) : (
                        <LockIcon aria-hidden />
                      )}
                      {capitalize(visibility)}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className='sm:max-w-md'>
                    <DialogHeader>
                      <DialogTitle>Change visibility</DialogTitle>
                      <DialogDescription>
                        Keep this post private or make it publicly accessible.
                      </DialogDescription>
                    </DialogHeader>
                    <div className='space-y-2'>
                      <Label htmlFor='visibility' className='text-sm font-medium'>
                        Visibility
                      </Label>
                      <Select
                        value={visibility}
                        onValueChange={(value: unknown) => {
                          const strValue = value as string
                          if (
                            strValue === (Visibility.Public as string) ||
                            strValue === (Visibility.Private as string)
                          ) {
                            setVisibility(strValue as Visibility)
                          }
                        }}
                      >
                        <SelectTrigger id='visibility' className='w-full'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={Visibility.Public}>
                            <div className='flex items-center gap-2'>
                              <GlobeIcon className='size-4' />
                              <span>Public</span>
                            </div>
                          </SelectItem>
                          <SelectItem value={Visibility.Private}>
                            <div className='flex items-center gap-2'>
                              <LockIcon className='size-4' />
                              <span>Private</span>
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <DialogFooter>
                      <Button
                        disabled={action.isExecuting}
                        onClick={handleVisibilityChange}
                        className='w-full cursor-pointer sm:w-auto'
                      >
                        {action.isExecuting && submittingAction === 'visibility' ? (
                          <Loader2Icon className='animate-spin' />
                        ) : null}
                        Save changes
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>

            {/* Title — styled like the article h1 it becomes */}
            <div>
              <Label htmlFor='title' className='sr-only'>
                Title
              </Label>
              <Input
                type='text'
                id='title'
                placeholder='Post title'
                value={title}
                maxLength={200}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setTitle(e.target.value)
                }}
                className='font-heading text-foreground placeholder:text-muted-foreground/40 focus-visible:border-foreground/30 h-auto border-0 border-b border-transparent bg-transparent px-0 text-3xl font-semibold tracking-tight focus-visible:ring-0 sm:text-4xl'
                aria-label='Post title'
              />
            </div>
            <div>
              <Label htmlFor='description' className='sr-only'>
                Description
              </Label>
              <Textarea
                placeholder='Short description shown on cards and in search results'
                id='description'
                rows={2}
                value={description ?? ''}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) => {
                  setDescription(e.target.value)
                }}
                className='text-muted-foreground resize-none border-0 bg-transparent px-0 text-base shadow-none focus-visible:border-0 focus-visible:ring-0'
                aria-label='Post description'
              />
            </div>

            {/* Banner Image */}
            <div className='border-border space-y-2.5 border-t pt-5'>
              <div className='flex items-center justify-between gap-2'>
                <Label htmlFor='banner' className='font-medium'>
                  Banner image (optional)
                </Label>
                {banner.trim() && (
                  <button
                    type='button'
                    onClick={() => {
                      setBanner('')
                      setBannerError(false)
                    }}
                    className='text-muted-foreground hover:text-destructive inline-flex cursor-pointer items-center gap-1 text-sm transition-colors'
                  >
                    <XIcon aria-hidden />
                    Remove
                  </button>
                )}
              </div>
              <Input
                id='banner'
                type='text'
                placeholder='https://example.com/banner.jpg or /images/cover.png'
                value={banner}
                maxLength={500}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setBanner(e.target.value)
                  setBannerError(false)
                }}
                aria-label='Post banner image URL'
              />
              {banner.trim() && !bannerError && (
                <div className='border-border bg-muted/10 relative h-44 w-full max-w-2xl overflow-hidden rounded-xl border sm:h-52'>
                  {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary user-supplied URL preview */}
                  <img
                    src={banner.trim()}
                    alt='Post banner preview'
                    className='size-full object-contain'
                    onError={() => setBannerError(true)}
                  />
                </div>
              )}
              {banner.trim() && bannerError && (
                <p className='text-destructive text-sm'>
                  This image could not be loaded. Check the link or path.
                </p>
              )}
            </div>
          </div>

          <div className='bg-border h-px w-full' role='separator' />

          {/* Tags & Topics */}
          <div className='space-y-4 p-5 sm:p-6'>
            <div className='flex items-center justify-between gap-2'>
              <p className='font-medium'>Tags</p>
              <span className='text-muted-foreground text-sm'>
                {tags.length} {tags.length === 1 ? 'tag' : 'tags'}
              </span>
            </div>

            {/* Current Tags */}
            <div className='flex flex-wrap items-center gap-1.5'>
              {tags.map((tag) => (
                <span
                  key={tag}
                  className='bg-tonal text-tonal-foreground inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium'
                >
                  {tag}
                  <button
                    type='button'
                    onClick={() => handleRemoveTag(tag)}
                    className='hover:text-destructive cursor-pointer p-1 transition-colors'
                    title={`Remove ${tag}`}
                    aria-label={`Remove tag ${tag}`}
                  >
                    <XIcon className='size-3' />
                  </button>
                </span>
              ))}

              {/* Tag Input */}
              <div className='flex items-center gap-1'>
                <Input
                  id='post-tags'
                  type='text'
                  placeholder='Add a tag'
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagInputKeyDown}
                  className='h-9 max-w-44'
                />
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  onClick={() => handleAddTag(tagInput)}
                  disabled={!tagInput.trim()}
                >
                  <PlusIcon aria-hidden />
                  <span className='sr-only'>Add tag</span>
                </Button>
              </div>
            </div>

            {/* Quick Suggestions from SITE_TOPICS */}
            <div className='pt-1'>
              <p className='text-muted-foreground mb-2 text-sm'>Suggested tags</p>
              <div className='flex flex-wrap gap-1.5'>
                {SITE_TOPICS.map((topic) => {
                  const isSelected = tags.some((t) => t.toLowerCase() === topic.toLowerCase())
                  return (
                    <button
                      key={topic}
                      type='button'
                      onClick={() => (isSelected ? handleRemoveTag(topic) : handleAddTag(topic))}
                      className={cn(
                        'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-sm transition-colors',
                        isSelected
                          ? 'bg-primary text-primary-foreground border-transparent'
                          : 'border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                      )}
                      aria-pressed={isSelected}
                    >
                      {isSelected ? (
                        <CheckIcon className='size-4' aria-hidden />
                      ) : (
                        <PlusIcon className='size-4' aria-hidden />
                      )}
                      {topic}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className='bg-border h-px w-full' role='separator' />

          {/* Content */}
          <div>
            <div className='border-border flex items-center justify-between gap-2 border-b px-5 py-3 sm:px-6'>
              <p className='font-medium'>Content</p>
              <div className='flex items-center gap-2.5'>
                <Switch
                  id='preview-toggle'
                  checked={showPreview}
                  onCheckedChange={setShowPreview}
                  aria-label='Toggle live preview'
                />
                <Label
                  htmlFor='preview-toggle'
                  className='inline-flex cursor-pointer items-center gap-1.5 text-sm select-none'
                >
                  {showPreview ? (
                    <EyeIcon className='size-4' aria-hidden />
                  ) : (
                    <EyeOffIcon className='size-4' aria-hidden />
                  )}
                  {showPreview ? 'Previewing' : 'Preview'}
                </Label>
              </div>
            </div>

            <div className='bg-card'>
              {showPreview ? (
                <LivePreview content={content ?? ''} />
              ) : (
                <Editor
                  options={{ content }}
                  onChange={(editor) => {
                    setContent(editor.getHTML())
                  }}
                  onMetadataExtracted={({
                    title: extractedTitle,
                    description: extractedDescription
                  }) => {
                    if (extractedTitle) {
                      setTitle(extractedTitle)
                    }
                    if (extractedDescription) {
                      setDescription(extractedDescription)
                    }
                  }}
                />
              )}
            </div>
          </div>

          {/* Sticky Action Bar */}
          <div className='border-border bg-card sticky bottom-0 z-10 flex flex-col-reverse items-stretch justify-between gap-2 rounded-b-2xl border-t px-4 py-3 sm:flex-row sm:items-center sm:gap-3'>
            <p className='text-muted-foreground text-sm max-sm:hidden'>Press Ctrl+S to save</p>
            <div
              className={cn(
                'flex items-center gap-2',
                isAdmin && !isPublished && 'justify-between sm:justify-end'
              )}
            >
              {(!isPublished || !isAdmin) && (
                <Button
                  onClick={() => handleUpdatePost(false)}
                  disabled={action.isExecuting}
                  variant={isAdmin ? 'outline' : 'default'}
                >
                  {action.isExecuting && submittingAction === 'draft' && (
                    <Loader2Icon className='animate-spin' />
                  )}
                  Save as draft
                </Button>
              )}
              {isAdmin && (
                <Button onClick={() => handleUpdatePost(true)} disabled={action.isExecuting}>
                  {action.isExecuting && submittingAction === 'publish' && (
                    <Loader2Icon className='animate-spin' />
                  )}
                  {isPublished ? 'Update post' : 'Publish post'}
                </Button>
              )}
            </div>
          </div>
        </FrameBody>
      </Frame>
    </div>
  )
}

export default Form

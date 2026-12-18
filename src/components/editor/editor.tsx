'use client'

import type { ExtractedMetadata } from './toolbar/markdown-dialog'

import '@/styles/editor.css'

import { EditorContent, type EditorEvents, type EditorOptions, useEditor } from '@tiptap/react'
import { Loader2Icon } from 'lucide-react'
import { useRef } from 'react'

import { cn } from '@/utils'

import { EditorBubbleMenu } from './bubble-menu'
import { EditorStats } from './editor-stats'
import { extensions } from './extensions'
import Toolbar from './toolbar'

export type EditorProps = {
  options?: Partial<EditorOptions>
  onChange?: (editor: EditorEvents['update']['editor']) => void
  onMetadataExtracted?: (meta: ExtractedMetadata) => void
  placeholder?: string
  className?: string
  showToolbar?: boolean
  showStats?: boolean
  showBubbleMenu?: boolean
}

export const Editor = (props: EditorProps) => {
  const {
    options,
    onChange,
    onMetadataExtracted,
    placeholder = 'Start writing your post...',
    className,
    showToolbar = true,
    showStats = true,
    showBubbleMenu = true
  } = props

  const editorRef = useRef<HTMLDivElement>(null)

  const isEditable = options?.editable !== false

  const editor = useEditor({
    extensions,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: cn(
          'prose max-w-none flex-1 transition-all focus:outline-none',
          isEditable ? 'min-h-[320px] p-5 sm:min-h-[380px] sm:p-6' : 'min-h-0 p-0'
        ),
        placeholder
      }
    },
    onUpdate: ({ editor: e }) => {
      if (onChange) {
        onChange(e)
      }
    },
    ...options
  })

  if (!editor) {
    return (
      <div className='flex min-h-[220px] items-center justify-center'>
        <Loader2Icon className='text-muted-foreground size-7 animate-spin' />
      </div>
    )
  }

  const plainText = editor.getText() || ''

  return (
    <div
      ref={editorRef}
      className={cn(
        'group relative flex w-full flex-col overflow-x-clip transition-all duration-200',
        className
      )}
    >
      {/* Bubble Menu for text selection */}
      {isEditable && showBubbleMenu && <EditorBubbleMenu editor={editor} />}

      {/* Main Sticky Toolbar */}
      {isEditable && showToolbar && (
        <div className='bg-muted sticky top-16 z-20 mx-2 rounded-[1.375rem] p-1 sm:mx-3'>
          <Toolbar editor={editor} onMetadataExtracted={onMetadataExtracted} />
        </div>
      )}

      {/* Editor Content Area */}
      <EditorContent
        editor={editor}
        className='w-full flex-1 bg-transparent'
        aria-label='Rich text editor'
      />

      {/* Real-time word/char stats and shortcuts */}
      {isEditable && showStats && <EditorStats text={plainText} />}
    </div>
  )
}

export default Editor

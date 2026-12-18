'use client'

import type { ReactNodeViewProps } from '@tiptap/react'
import type { ReactNode } from 'react'

import { CodeBlockNodeView } from './editor/code-block-node-view'
import { DiagramNodeView } from './editor/diagram-node-view'
import { ImageNodeView } from './editor/image-node-view'
import { MathNodeView } from './editor/math-node-view'

const nodeViews = {
  codeBlock: CodeBlockNodeView,
  diagram: DiagramNodeView,
  image: ImageNodeView,
  math: MathNodeView
}

export type ArticleNodeViewProps = {
  type: keyof typeof nodeViews
  attrs: Record<string, unknown>
  text: string
  children?: ReactNode
}

const noop = () => {
  // Articles are read-only
}

/**
 * Shows one of the editor's node views in a published article. There is no
 * editor here, so the view gets the few read-only props it uses.
 */
export const ArticleNodeView = ({ type, attrs, text, children }: ArticleNodeViewProps) => {
  const NodeView = nodeViews[type]
  const props = {
    node: { attrs, textContent: text },
    editor: { isEditable: false },
    selected: false,
    updateAttributes: noop
  } as unknown as ReactNodeViewProps

  return <NodeView {...props}>{children}</NodeView>
}

type ArticleCheckboxProps = {
  checked: boolean
  label: string
}

/** A task list checkbox that shows its state but cannot be changed. */
export const ArticleCheckbox = ({ checked, label }: ArticleCheckboxProps) => (
  <input type='checkbox' checked={checked} onChange={noop} aria-label={label} />
)

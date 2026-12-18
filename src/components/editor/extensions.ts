import type { ComponentType } from 'react'

import {
  type AnyExtension,
  Node,
  type ReactNodeViewProps,
  ReactNodeViewRenderer
} from '@tiptap/react'

import { baseExtensions } from './base-extensions'
import { CodeBlockNodeView } from './code-block-node-view'
import { DiagramNodeView } from './diagram-node-view'
import { ImageNodeView } from './image-node-view'
import { MathNodeView } from './math-node-view'

const nodeViews = new Map<string, ComponentType<ReactNodeViewProps>>([
  ['codeBlock', CodeBlockNodeView],
  ['diagram', DiagramNodeView],
  ['image', ImageNodeView],
  ['math', MathNodeView]
])

export const extensions: AnyExtension[] = baseExtensions.map((extension) => {
  const nodeView = nodeViews.get(extension.name)
  if (!nodeView || !(extension instanceof Node)) return extension

  return extension.extend({
    addNodeView: () => ReactNodeViewRenderer(nodeView)
  })
})

/* eslint-disable sonarjs/function-return-type -- these functions all return React nodes */
import type { DOMOutputSpec, Mark, Node as ProseMirrorNode } from '@tiptap/pm/model'

import '@/styles/editor.css'

import { createElement, Fragment, type ReactNode } from 'react'

import { parseArticle } from '@/lib/parse-article'

import { ArticleCheckbox, ArticleNodeView, type ArticleNodeViewProps } from './article-node-view'
import { lowlight } from './editor/base-extensions'

const NODE_VIEWS = new Set<string>(['codeBlock', 'diagram', 'image', 'math'] satisfies Array<
  ArticleNodeViewProps['type']
>)

const hasNodeView = (type: string): type is ArticleNodeViewProps['type'] => NODE_VIEWS.has(type)

/** HTML attributes that React spells differently */
const REACT_PROPS: Record<string, string> = {
  allowfullscreen: 'allowFullScreen',
  class: 'className',
  colspan: 'colSpan',
  rowspan: 'rowSpan'
}

/** The YouTube extension also lists its player options here, but only the URL needs those */
const IFRAME_ATTRIBUTES = new Set(['allowfullscreen', 'class', 'height', 'src', 'width'])

const parseStyle = (style: string): Record<string, string> => {
  const result: Record<string, string> = {}
  for (const declaration of style.split(';')) {
    const colon = declaration.indexOf(':')
    if (colon === -1) continue
    const property = declaration.slice(0, colon).trim()
    const name = property.startsWith('--')
      ? property
      : property.replaceAll(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())
    result[name] = declaration.slice(colon + 1).trim()
  }
  return result
}

type SpecAttributes = Record<string, string | number | boolean | null | undefined>

const toReactProps = (tag: string, attributes: SpecAttributes): Record<string, unknown> => {
  const props: Record<string, unknown> = {}
  for (const [attribute, value] of Object.entries(attributes)) {
    if (value === null || value === undefined) continue
    if (tag === 'iframe' && !IFRAME_ATTRIBUTES.has(attribute)) continue
    const name = REACT_PROPS[attribute] ?? attribute
    if (name === 'style') props.style = parseStyle(String(value))
    else if (name === 'allowFullScreen') props[name] = value === true || value === 'true'
    else props[name] = String(value)
  }
  return props
}

/**
 * Turns the output of an extension's `renderHTML` into React elements. A `0` in
 * the spec marks the place of the content.
 */
const renderSpec = (spec: DOMOutputSpec, content: ReactNode, text: string): ReactNode => {
  if (typeof spec === 'string') return spec
  if (!Array.isArray(spec)) return content

  const [tag, ...rest] = spec as [string, ...unknown[]]
  const [first] = rest
  const hasAttributes = typeof first === 'object' && first !== null && !Array.isArray(first)
  const attributes = hasAttributes ? (first as SpecAttributes) : {}

  if (tag === 'input') {
    return <ArticleCheckbox checked={Boolean(attributes.checked)} label={text || 'Empty task'} />
  }

  const children = (hasAttributes ? rest.slice(1) : rest).map((child) =>
    child === 0 ? content : renderSpec(child as DOMOutputSpec, content, text)
  )
  return createElement(tag, toReactProps(tag, attributes), ...children)
}

type HighlightNode = ReturnType<typeof lowlight.highlight>['children'][number]

const renderHighlightNode = (node: HighlightNode, key: number): ReactNode => {
  if (node.type === 'text') return node.value
  if (node.type !== 'element') return null

  const { className } = node.properties
  return (
    <span key={key} className={Array.isArray(className) ? className.join(' ') : undefined}>
      {node.children.map((child, index) => renderHighlightNode(child, index))}
    </span>
  )
}

const renderCode = (node: ProseMirrorNode): ReactNode => {
  const language = (node.attrs.language as string | null) ?? 'plaintext'
  const code = node.textContent
  const { children } = lowlight.registered(language)
    ? lowlight.highlight(language, code)
    : lowlight.highlightAuto(code)

  return children.map((child, index) => renderHighlightNode(child, index))
}

/**
 * The editor ends every line that does not finish with plain text with a line
 * break, which keeps empty paragraphs open. Articles follow the same rule, so
 * the author's spacing stays the same.
 */
const needsTrailingBreak = ({ lastChild }: ProseMirrorNode) =>
  !lastChild?.text || lastChild.text.endsWith('\n')

const renderNode = (node: ProseMirrorNode): ReactNode => {
  if (node.isText) return node.text

  const { name } = node.type
  if (hasNodeView(name)) {
    const Wrapper = node.isInline ? 'span' : 'div'
    return (
      <Wrapper className={`react-renderer node-${name}`}>
        <ArticleNodeView type={name} attrs={{ ...node.attrs }} text={node.textContent}>
          {name === 'codeBlock' && renderCode(node)}
        </ArticleNodeView>
      </Wrapper>
    )
  }

  const content = (
    <>
      {renderNodes(node.children)}
      {node.isTextblock && needsTrailingBreak(node) && <br className='ProseMirror-trailingBreak' />}
    </>
  )
  const spec = node.type.spec.toDOM?.(node)
  return spec ? renderSpec(spec, content, node.textContent) : content
}

/**
 * Renders siblings, putting adjacent nodes that share a mark into one element, so a
 * link with a bold word in it stays a single link.
 */
const renderNodes = (nodes: readonly ProseMirrorNode[], depth = 0): ReactNode => {
  const result: ReactNode[] = []
  let index = 0

  while (index < nodes.length) {
    const start = index
    const node = nodes[index++]
    if (!node) break

    const mark: Mark | undefined = node.marks[depth]
    if (!mark) {
      result.push(<Fragment key={start}>{renderNode(node)}</Fragment>)
      continue
    }

    while (nodes[index]?.marks[depth]?.eq(mark)) index++
    const group = nodes.slice(start, index)
    const content = renderNodes(group, depth + 1)
    const text = group.map((item) => item.textContent).join('')
    const spec = mark.type.spec.toDOM?.(mark, node.isInline)
    result.push(<Fragment key={start}>{spec ? renderSpec(spec, content, text) : content}</Fragment>)
  }

  return result
}

type ArticleContentProps = {
  content: string
}

/**
 * The body of a published article, rendered on the server. It has the same
 * markup and class names as the editor, so both share their styles.
 */
const ArticleContent = ({ content }: ArticleContentProps) => (
  <div className='tiptap ProseMirror prose relative w-full max-w-none overflow-x-clip'>
    {renderNodes(parseArticle(content).children)}
  </div>
)

export default ArticleContent

/* eslint-enable sonarjs/function-return-type -- closes the disable at the top */

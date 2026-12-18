import { getSchema } from '@tiptap/core'
import { DOMParser, type Node as ProseMirrorNode } from '@tiptap/pm/model'
import { parseHTML } from 'linkedom'

import { baseExtensions } from '@/components/editor/base-extensions'

const schema = getSchema(baseExtensions)
const parser = DOMParser.fromSchema(schema)

/**
 * Reads stored post HTML into an editor document, on the server. Only nodes,
 * marks and attributes known to the editor schema survive, so scripts, event
 * handlers and unknown elements in the stored HTML are dropped here.
 */
export const parseArticle = (html: string): ProseMirrorNode => {
  const { document } = parseHTML(`<!DOCTYPE html><html><body>${html}</body></html>`)
  return parser.parse(document.body)
}

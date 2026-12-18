'use client'

import { NodeViewContent, NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import {
  CheckIcon,
  CopyIcon,
  FileCodeIcon,
  GitCompareIcon,
  HashIcon,
  LayersIcon,
  TerminalIcon
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { toast } from 'sonner'

import { DiagramNodeView } from '@/components/editor/diagram-node-view'
import { useRunbookVariables } from '@/components/runbook-variables'
import { cn } from '@/utils'

const LANGUAGES = [
  { label: 'Plain Text', value: 'plaintext' },
  { label: 'Mermaid Diagram', value: 'mermaid' },
  { label: 'Diff (+ / -)', value: 'diff' },
  { label: 'YAML / Kubernetes', value: 'yaml' },
  { label: 'Dockerfile', value: 'dockerfile' },
  { label: 'Bash / Shell', value: 'bash' },
  { label: 'HCL / Terraform', value: 'hcl' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'JavaScript', value: 'javascript' },
  { label: 'Python', value: 'python' },
  { label: 'JSON', value: 'json' },
  { label: 'SQL', value: 'sql' },
  { label: 'Go', value: 'go' },
  { label: 'Rust', value: 'rust' },
  { label: 'HTML', value: 'html' },
  { label: 'CSS', value: 'css' },
  { label: 'Markdown', value: 'markdown' }
]

type CodeBlockNodeViewProps = ReactNodeViewProps & {
  /** The highlighted code, when an article renders it without an editor */
  children?: ReactNode
}

export const CodeBlockNodeView = (props: CodeBlockNodeViewProps) => {
  const { node, updateAttributes, editor, children } = props
  const [copied, setCopied] = useState(false)
  const [showLineNumbers, setShowLineNumbers] = useState(node.attrs.showLineNumbers !== false)

  const { substitute, hasCustomizations } = useRunbookVariables()

  const currentLanguage = (node.attrs.language as string) || 'plaintext'
  const filename = (node.attrs.filename as string) || ''

  const handleCopy = () => {
    const rawCode = node.textContent
    const codeText = substitute(rawCode)
    void globalThis.navigator.clipboard.writeText(codeText)
    setCopied(true)
    if (hasCustomizations && codeText !== rawCode) {
      toast.success('Copied with custom runbook parameters applied!')
    }
    setTimeout(() => setCopied(false), 1800)
  }

  const selectedLanguageLabel =
    LANGUAGES.find((lang) => lang.value === currentLanguage)?.label ?? currentLanguage

  const isTerminal = currentLanguage === 'bash' || currentLanguage === 'shell'
  const isDiff = currentLanguage === 'diff'
  const isMermaid = currentLanguage === 'mermaid'

  const lineCount = node.textContent.split('\n').length

  const languageIcon = (
    <>
      {isMermaid && <LayersIcon className='text-foreground size-3.5 shrink-0' />}
      {isTerminal && <TerminalIcon className='size-3.5 shrink-0' />}
      {isDiff && <GitCompareIcon className='size-3.5 shrink-0' />}
      {!isTerminal && !isDiff && !isMermaid && (
        <FileCodeIcon className='size-3.5 shrink-0 opacity-70' />
      )}
    </>
  )

  // In reading mode, render mermaid diagrams directly
  if (isMermaid && !editor.isEditable) {
    return (
      <DiagramNodeView
        {...props}
        node={
          {
            attrs: {
              code: node.textContent,
              caption: filename || 'Architecture diagram'
            }
          } as unknown as ReactNodeViewProps['node']
        }
      />
    )
  }

  // ── Authoring mode: keep the controls (language select, filename,
  // line-number toggle) so editors keep their tooling. ──
  if (editor.isEditable) {
    const filenameElement = (
      <input
        type='text'
        value={filename}
        placeholder='filename (e.g. main.tf, deployment.yaml)'
        onChange={(e) => updateAttributes({ filename: e.target.value })}
        className='border-border bg-background text-foreground placeholder:text-muted-foreground/50 focus:border-primary h-9 w-56 rounded-lg border px-2.5 text-sm outline-none'
      />
    )

    return (
      <NodeViewWrapper className='not-prose code-block-editing border-border bg-card relative my-6 w-full overflow-hidden rounded-2xl border'>
        <div className='border-border flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 select-none sm:px-4'>
          <div className='flex flex-wrap items-center gap-2'>
            <select
              contentEditable={false}
              value={currentLanguage}
              onChange={(e) => updateAttributes({ language: e.target.value })}
              className='border-border bg-background text-foreground hover:border-primary focus:border-primary h-9 cursor-pointer rounded-lg border px-2 text-sm transition-colors outline-none'
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>

            {filenameElement}
          </div>

          <div className='flex items-center gap-2'>
            <button
              type='button'
              onClick={() => {
                const next = !showLineNumbers
                setShowLineNumbers(next)
                updateAttributes({ showLineNumbers: next })
              }}
              className={cn(
                'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-sm transition-colors',
                showLineNumbers
                  ? 'bg-primary text-primary-foreground border-transparent'
                  : 'border-border bg-background text-muted-foreground hover:border-primary hover:text-foreground'
              )}
              title='Toggle line numbers'
            >
              <HashIcon className='size-3' />
              <span>
                {lineCount} {lineCount === 1 ? 'line' : 'lines'}
              </span>
            </button>

            <button
              type='button'
              onClick={handleCopy}
              className='border-border bg-background text-muted-foreground hover:border-primary hover:bg-muted hover:text-foreground inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-sm transition-colors'
              title='Copy code to clipboard'
            >
              {copied ? (
                <>
                  <CheckIcon className='text-foreground size-3' />
                  <span className='text-foreground font-semibold'>Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon className='size-3' />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Code Editor Body */}
        <div className='bg-card/60 relative flex w-full max-w-full overflow-x-auto overscroll-x-contain'>
          {showLineNumbers && (
            <div
              aria-hidden
              className='border-border bg-muted/20 text-muted-foreground/40 sticky left-0 z-10 flex flex-col border-r px-3 py-3.5 text-right font-mono text-[12px] leading-relaxed select-none'
            >
              {Array.from({ length: lineCount }, (_, i) => (
                <span key={i}>{i + 1}</span>
              ))}
            </div>
          )}

          <pre
            className={cn(
              'selection:bg-foreground selection:text-background w-full max-w-full overflow-x-auto p-3.5 font-mono text-sm leading-relaxed break-normal whitespace-pre',
              isDiff && 'bg-background/40',
              showLineNumbers && 'pl-3'
            )}
          >
            <NodeViewContent
              as='code'
              className={cn(`language-${currentLanguage}`, 'break-normal whitespace-pre')}
            />
          </pre>
        </div>
      </NodeViewWrapper>
    )
  }

  // ── Reading mode ──
  return (
    <NodeViewWrapper
      as='figure'
      className='not-prose code-block-figure border-border bg-card relative my-6 w-full overflow-hidden rounded-2xl border'
    >
      <figcaption className='border-border flex min-h-11 items-center gap-2 border-b py-1 pr-1.5 pl-4 text-sm select-none'>
        {languageIcon}
        <span className='text-muted-foreground min-w-0 flex-1 truncate'>
          {filename || selectedLanguageLabel}
        </span>
        {hasCustomizations && (
          <span className='bg-tonal text-tonal-foreground rounded-lg px-2 py-0.5 text-xs font-medium'>
            Your values
          </span>
        )}
        <button
          type='button'
          onClick={handleCopy}
          className='text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 transition-colors'
          aria-label='Copy code to clipboard'
        >
          {copied ? <CheckIcon className='text-primary size-4' /> : <CopyIcon className='size-4' />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>

      <div className='bg-muted/50 flex w-full max-w-full overflow-x-auto overscroll-x-contain py-4'>
        {showLineNumbers && (
          <div
            aria-hidden
            className='text-muted-foreground flex shrink-0 flex-col pl-4 text-right font-mono text-sm leading-relaxed select-none'
          >
            {Array.from({ length: lineCount }, (_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>
        )}

        <pre className='w-full max-w-full overflow-x-auto !px-4 font-mono !text-sm leading-relaxed break-normal whitespace-pre'>
          <NodeViewContent
            as='code'
            className={cn(`language-${currentLanguage}`, 'break-normal whitespace-pre')}
          >
            {children}
          </NodeViewContent>
        </pre>
      </div>
    </NodeViewWrapper>
  )
}

export default CodeBlockNodeView

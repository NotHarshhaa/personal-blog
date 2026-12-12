'use client'

import { NodeViewWrapper, type ReactNodeViewProps } from '@tiptap/react'
import {
  CheckIcon,
  CodeIcon,
  CopyIcon,
  EyeIcon,
  LayersIcon,
  Maximize2Icon,
  Minimize2Icon,
  RotateCcwIcon,
  ZoomInIcon,
  ZoomOutIcon
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { toast } from 'sonner'

import { cn } from '@/lib/utils'

export const DEFAULT_DIAGRAM_TEMPLATE = `flowchart LR
    Client([Client / Browser]) --> WAF[Cloudflare / AWS WAF]
    WAF --> Ingress[Traefik / NGINX Ingress]
    
    subgraph K8S ["Kubernetes Cluster (0px Radius)"]
        direction TB
        Ingress --> APIGateway[API Gateway]
        APIGateway --> AuthSvc[Auth Service]
        APIGateway --> CoreAPI[Core Service]
        CoreAPI --> Cache[(Redis Cache)]
    end
    
    CoreAPI --> DB[(PostgreSQL + pgvector)]
    CoreAPI --> S3[(Object Store)]`

const ARCHITECTURE_TEMPLATES = [
  {
    label: 'K8s Microservices',
    code: DEFAULT_DIAGRAM_TEMPLATE
  },
  {
    label: 'GitOps CI/CD Pipeline',
    code: `flowchart LR
    Dev[Developer] -->|git push| GitHub[GitHub Repo]
    GitHub -->|webhook| Actions[GitHub Actions Runner]
    Actions -->|build & test| Registry[OCI Registry]
    Registry -.->|image digest| ArgoCD[ArgoCD Controller]
    ArgoCD -->|sync| Cluster[EKS / GKE Production]`
  },
  {
    label: 'Cloud VPC & Transit Gateway',
    code: `flowchart TB
    Internet((Public Internet)) --> IGW[Internet Gateway]
    IGW --> PublicSubnet[Public Subnet: NAT Gateway]
    
    subgraph VPC ["AWS VPC (10.0.0.0/16)"]
        PublicSubnet --> TGW[Transit Gateway]
        TGW --> PrivateA[Private Subnet 1a: App]
        TGW --> PrivateB[Private Subnet 1b: DB]
    end`
  }
]

export const DiagramNodeView = ({ node, updateAttributes, editor }: ReactNodeViewProps) => {
  const rawCode = (node.attrs.code as string) || DEFAULT_DIAGRAM_TEMPLATE
  const caption = (node.attrs.caption as string) || ''

  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  const [svgHtml, setSvgHtml] = useState<string>('')
  const [renderError, setRenderError] = useState<string | null>(null)
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedSvg, setCopiedSvg] = useState(false)
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>(
    editor.isEditable ? 'code' : 'preview'
  )
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Pan and zoom states
  const [scale, setScale] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const panRef = useRef({ x: 0, y: 0 })
  panRef.current = pan
  const [isDragging, setIsDragging] = useState(false)
  const isDraggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0 })
  const viewportRef = useRef<HTMLDivElement>(null)

  const reactId = useId().replaceAll(':', '_')
  const diagramId = `mermaid_diag_${reactId}`
  const textareaId = `mermaid_input_${reactId}`
  const captionInputId = `mermaid_caption_${reactId}`

  // Render SVG using Mermaid in the site's colors
  const renderDiagram = useCallback(
    async (codeToRender: string) => {
      try {
        const mermaidModule = await import('mermaid')
        const mermaid = mermaidModule.default

        // Same soft green-tinted neutrals as the rest of the site. Mermaid's
        // color maths only understands hex, not CSS variables.
        const lightColors = {
          background: 'transparent',
          primaryColor: '#ffffff',
          primaryTextColor: '#17211c',
          primaryBorderColor: '#2f7d57',
          lineColor: '#5d6b64',
          secondaryColor: '#e8f3ed',
          tertiaryColor: '#f3f6f4',
          mainBkg: '#ffffff',
          nodeBorder: '#2f7d57',
          clusterBkg: '#eef4f0',
          clusterBorder: '#c3d0c8',
          edgeLabelBackground: '#f3f6f4',
          fontFamily: 'sans-serif',
          fontSize: '14px'
        }

        const darkColors = {
          background: 'transparent',
          primaryColor: '#1b2420',
          primaryTextColor: '#e8eeea',
          primaryBorderColor: '#5fbf8f',
          lineColor: '#9aa9a1',
          secondaryColor: '#20332a',
          tertiaryColor: '#151c19',
          mainBkg: '#1b2420',
          nodeBorder: '#5fbf8f',
          clusterBkg: '#17201c',
          clusterBorder: '#3a4942',
          edgeLabelBackground: '#151c19',
          fontFamily: 'sans-serif',
          fontSize: '14px'
        }

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          themeVariables: isDark ? darkColors : lightColors
        })

        const renderContainerId = `${diagramId}_render`
        const { svg } = await mermaid.render(renderContainerId, codeToRender)

        setSvgHtml(svg)
        setRenderError(null)
      } catch (error) {
        setRenderError(
          error instanceof Error ? error.message : 'Syntax error in the diagram definition'
        )
      }
    },
    [isDark, diagramId]
  )

  useEffect(() => {
    void renderDiagram(rawCode)
  }, [rawCode, renderDiagram])

  // Pan drag handling via event listeners to allow dragging smoothly across the entire window
  useEffect(() => {
    const el = viewportRef.current
    if (!el || activeTab !== 'preview') return

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return
      isDraggingRef.current = true
      setIsDragging(true)
      dragStartRef.current = { x: e.clientX - panRef.current.x, y: e.clientY - panRef.current.y }
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return
      setPan({
        x: e.clientX - dragStartRef.current.x,
        y: e.clientY - dragStartRef.current.y
      })
    }

    const handleMouseUp = () => {
      if (!isDraggingRef.current) return
      isDraggingRef.current = false
      setIsDragging(false)
    }

    el.addEventListener('mousedown', handleMouseDown)
    globalThis.window.addEventListener('mousemove', handleMouseMove)
    globalThis.window.addEventListener('mouseup', handleMouseUp)

    return () => {
      el.removeEventListener('mousedown', handleMouseDown)
      globalThis.window.removeEventListener('mousemove', handleMouseMove)
      globalThis.window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [activeTab])

  // Zoom controls
  const zoomIn = () => setScale((s) => Math.min(3, Math.round((s + 0.25) * 100) / 100))
  const zoomOut = () => setScale((s) => Math.max(0.4, Math.round((s - 0.25) * 100) / 100))
  const resetView = () => {
    setScale(1)
    setPan({ x: 0, y: 0 })
  }

  const handleCopyCode = () => {
    void globalThis.navigator.clipboard.writeText(rawCode)
    setCopiedCode(true)
    toast.success('Mermaid definition copied to clipboard')
    setTimeout(() => setCopiedCode(false), 2000)
  }

  const handleCopySvg = () => {
    if (!svgHtml) return
    void globalThis.navigator.clipboard.writeText(svgHtml)
    setCopiedSvg(true)
    toast.success('Clean SVG copied to clipboard')
    setTimeout(() => setCopiedSvg(false), 2000)
  }

  const toolClass =
    'text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-9 cursor-pointer items-center justify-center rounded-lg transition-colors'
  const tabClass = (active: boolean) =>
    cn(
      'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm transition-colors',
      active
        ? 'bg-card text-foreground font-medium shadow-sm'
        : 'text-muted-foreground hover:text-foreground'
    )

  return (
    <NodeViewWrapper
      className={cn(
        'not-prose border-border bg-card my-6 w-full overflow-hidden rounded-2xl border',
        isFullscreen && 'fixed inset-4 z-50 my-0 w-auto shadow-2xl'
      )}
    >
      <div className='border-border flex flex-wrap items-center justify-between gap-2 border-b py-1 pr-1.5 pl-4 select-none'>
        <span className='text-muted-foreground flex min-h-9 min-w-0 items-center gap-2 text-sm'>
          <LayersIcon aria-hidden className='size-4 shrink-0' />
          <span className='truncate'>{caption || 'Diagram'}</span>
        </span>

        <div className='flex flex-wrap items-center'>
          {editor.isEditable && (
            <div className='bg-muted mr-2 flex rounded-xl p-1'>
              <button
                type='button'
                onClick={() => setActiveTab('code')}
                className={tabClass(activeTab === 'code')}
              >
                <CodeIcon className='size-4' />
                Code
              </button>
              <button
                type='button'
                onClick={() => setActiveTab('preview')}
                className={tabClass(activeTab === 'preview')}
              >
                <EyeIcon className='size-4' />
                Preview
              </button>
            </div>
          )}

          {activeTab === 'preview' && (
            <>
              <button
                type='button'
                onClick={zoomOut}
                title='Zoom out'
                aria-label='Zoom out'
                className={toolClass}
              >
                <ZoomOutIcon className='size-4' />
              </button>
              <span className='text-muted-foreground min-w-11 text-center text-sm tabular-nums'>
                {Math.round(scale * 100)}%
              </span>
              <button
                type='button'
                onClick={zoomIn}
                title='Zoom in'
                aria-label='Zoom in'
                className={toolClass}
              >
                <ZoomInIcon className='size-4' />
              </button>
              <button
                type='button'
                onClick={resetView}
                title='Reset view'
                aria-label='Reset view'
                className={toolClass}
              >
                <RotateCcwIcon className='size-4' />
              </button>
            </>
          )}

          <button
            type='button'
            onClick={handleCopyCode}
            title='Copy Mermaid code'
            aria-label='Copy Mermaid code'
            className={toolClass}
          >
            {copiedCode ? (
              <CheckIcon className='text-primary size-4' />
            ) : (
              <CopyIcon className='size-4' />
            )}
          </button>
          <button
            type='button'
            onClick={handleCopySvg}
            title='Copy SVG'
            aria-label='Copy SVG'
            className={cn(toolClass, 'hidden w-auto gap-1.5 px-2.5 text-sm sm:inline-flex')}
          >
            {copiedSvg && <CheckIcon className='text-primary size-4' />}
            SVG
          </button>
          <button
            type='button'
            onClick={() => setIsFullscreen((prev) => !prev)}
            title={isFullscreen ? 'Exit full screen' : 'Full screen'}
            aria-label={isFullscreen ? 'Exit full screen' : 'Full screen'}
            className={toolClass}
          >
            {isFullscreen ? (
              <Minimize2Icon className='size-4' />
            ) : (
              <Maximize2Icon className='size-4' />
            )}
          </button>
        </div>
      </div>

      {/* Editor Tab (Authoring Mode) */}
      {editor.isEditable && activeTab === 'code' && (
        <div className='space-y-3 p-3.5 sm:p-4'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <label htmlFor={textareaId} className='text-sm font-medium'>
              Mermaid code
            </label>
            <div className='flex flex-wrap gap-1'>
              {ARCHITECTURE_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.label}
                  type='button'
                  onClick={() => updateAttributes({ code: tmpl.code })}
                  className='border-border text-muted-foreground hover:border-primary hover:text-foreground h-8 cursor-pointer rounded-lg border px-2.5 text-sm transition-colors'
                >
                  {tmpl.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            id={textareaId}
            value={rawCode}
            onChange={(e) => updateAttributes({ code: e.target.value })}
            rows={8}
            className='border-border bg-background text-foreground focus:border-primary w-full rounded-xl border p-3 font-mono text-sm focus:outline-none'
            placeholder='flowchart LR&#10;    A[Client] --> B[Server]'
          />

          <div className='flex items-center gap-2'>
            <label htmlFor={captionInputId} className='shrink-0 text-sm font-medium'>
              Caption
            </label>
            <input
              id={captionInputId}
              type='text'
              value={caption}
              onChange={(e) => updateAttributes({ caption: e.target.value })}
              placeholder='e.g. Production Ingress & Event-Driven Topology'
              className='border-border bg-background text-foreground focus:border-primary h-10 w-full rounded-xl border px-3 text-sm focus:outline-none'
            />
          </div>
        </div>
      )}

      {/* Preview */}
      {activeTab === 'preview' && (
        <div className='bg-muted/40 relative overflow-hidden'>
          {renderError ? (
            <div className='text-destructive p-4 text-sm'>
              <p className='font-semibold'>This diagram could not be drawn</p>
              <pre className='mt-1 whitespace-pre-wrap'>{renderError}</pre>
            </div>
          ) : (
            <div
              ref={viewportRef}
              className={cn(
                'relative flex min-h-[300px] w-full items-center justify-center overflow-hidden p-6 select-none',
                isDragging ? 'cursor-grabbing' : 'cursor-grab',
                isFullscreen ? 'h-[calc(100vh-8rem)]' : 'max-h-[560px]'
              )}
            >
              {/* Pan & Zoom Transformer Layer */}
              <div
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
                  transformOrigin: 'center center',
                  transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                }}
                className='pointer-events-none flex w-full max-w-full items-center justify-center'
                dangerouslySetInnerHTML={{ __html: svgHtml }}
              />
            </div>
          )}
        </div>
      )}
    </NodeViewWrapper>
  )
}

export default DiagramNodeView

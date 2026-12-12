'use client'

import { ChevronDown, ChevronUp, Plus, RefreshCw, SlidersHorizontal, X } from 'lucide-react'
import {
  createContext,
  type ReactNode,
  type SyntheticEvent,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react'
import { toast } from 'sonner'

import { Frame } from '@/components/frame'
import { IconTile } from '@/components/section'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type RunbookContextType = {
  variables: Record<string, string>
  defaults: Record<string, string>
  customKeys: string[]
  setVariable: (key: string, value: string) => void
  addVariable: (key: string, defaultValue?: string) => string | null
  removeVariable: (key: string) => void
  resetVariables: () => void
  substitute: (text: string) => string
  hasCustomizations: boolean
  activeCount: number
}

const RunbookContext = createContext<RunbookContextType | null>(null)
RunbookContext.displayName = 'RunbookContext'

// Non-parameter shell built-ins to ignore
const IGNORED_SHELL_VARS = new Set([
  'PATH',
  'HOME',
  'USER',
  'SHELL',
  'PWD',
  'TERM',
  'LANG',
  'UID',
  'PID',
  'IFS',
  'RANDOM',
  'HOSTNAME',
  'LOGNAME',
  'MAIL',
  'EDITOR',
  'OLDPWD',
  'SHLVL',
  'OSTYPE',
  'MACHTYPE'
])

// Typical DevOps default values for commonly encountered parameters
const COMMON_PARAM_DEFAULTS: Record<string, string> = {
  NAMESPACE: 'production',
  AWS_REGION: 'us-east-1',
  CLUSTER_NAME: 'k8s-platform-prod',
  ENVIRONMENT: 'production',
  DOMAIN: 'example.internal',
  DOMAIN_NAME: 'example.internal',
  PROJECT_ID: 'cloud-platform-prod',
  IMAGE_TAG: 'v1.4.0',
  RELEASE_NAME: 'core-app',
  REPLICAS: '3',
  VPC_ID: 'vpc-0a1b2c3d4e5f',
  SUBNET_ID: 'subnet-0123456789abcdef',
  PORT: '8080'
}

/**
 * Scans article HTML/text for `$VARIABLE` or `${VARIABLE}` parameter patterns.
 */
export const scanContentForVariables = (content: string): Record<string, string> => {
  if (!content) return {}

  const detected: Record<string, string> = {}
  // Matches $UPPER_CASE_VAR or ${UPPER_CASE_VAR} with at least 3 uppercase/digit/underscore chars
  const regex = /\$(?:\{([A-Z][A-Z0-9_]{2,})\}|([A-Z][A-Z0-9_]{2,}))/g
  let match: RegExpExecArray | null

  while ((match = regex.exec(content)) !== null) {
    const varName = match[1] ?? match[2]
    if (!varName || IGNORED_SHELL_VARS.has(varName)) continue

    if (!(varName in detected)) {
      detected[varName] = COMMON_PARAM_DEFAULTS[varName] ?? varName.toLowerCase()
    }
  }

  return detected
}

type RunbookProviderProps = {
  children: ReactNode
  content?: string
  initialVariables?: Record<string, string>
}

export const RunbookProvider = ({
  children,
  content = '',
  initialVariables
}: RunbookProviderProps) => {
  // Extract detected variables from content on mount
  const scannedDefaults = useMemo(() => {
    const fromContent = scanContentForVariables(content)
    return { ...fromContent, ...initialVariables }
  }, [content, initialVariables])

  const [defaults, setDefaults] = useState<Record<string, string>>(scannedDefaults)
  const [variables, setVariables] = useState<Record<string, string>>(scannedDefaults)
  const [customKeys, setCustomKeys] = useState<string[]>([])

  // Sync if content changes
  useEffect(() => {
    setDefaults(scannedDefaults)
    setVariables((prev) => {
      const merged = { ...scannedDefaults }
      for (const [k, v] of Object.entries(prev)) {
        if (k in merged) {
          merged[k] = v
        }
      }
      return merged
    })
  }, [scannedDefaults])

  const setVariable = useCallback((key: string, value: string) => {
    setVariables((prev) => ({ ...prev, [key]: value }))
  }, [])

  const addVariable = useCallback((key: string, defaultValue = ''): string | null => {
    const normalized = key
      .replace(/^\$+/, '')
      .trim()
      .toUpperCase()
      .replaceAll(/[^A-Z0-9_]/g, '_')
    let start = 0
    while (start < normalized.length && normalized[start] === '_') start++
    let end = normalized.length
    while (end > start && normalized[end - 1] === '_') end--
    const cleanKey = normalized.slice(start, end)
    if (!cleanKey || !/^[A-Z][A-Z0-9_]*$/.test(cleanKey)) return null
    const initialVal = defaultValue || cleanKey.toLowerCase()
    setDefaults((prev) => ({ ...prev, [cleanKey]: initialVal }))
    setVariables((prev) => ({ ...prev, [cleanKey]: initialVal }))
    setCustomKeys((prev) => (prev.includes(cleanKey) ? prev : [...prev, cleanKey]))
    return cleanKey
  }, [])

  const removeVariable = useCallback((key: string) => {
    setVariables((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== key)))
    setDefaults((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== key)))
    setCustomKeys((prev) => prev.filter((k) => k !== key))
  }, [])

  const resetVariables = useCallback(() => {
    setVariables(defaults)
    toast.success('Runbook parameters reset to defaults')
  }, [defaults])

  const hasCustomizations = useMemo(() => {
    return Object.keys(variables).some((k) => variables[k] !== defaults[k])
  }, [variables, defaults])

  const activeCount = useMemo(() => Object.keys(variables).length, [variables])

  /**
   * Replaces occurrences of `$KEY` and `${KEY}` with the active customized value.
   */
  const substitute = useCallback(
    (text: string): string => {
      if (!text || Object.keys(variables).length === 0) return text

      let result = text
      for (const [key, val] of Object.entries(variables)) {
        if (!val || !/^[A-Z0-9_]+$/.test(key)) continue
        // Replace ${KEY} first, then $KEY (with word boundary / non-alphanumeric trailing check)
        const bracedRegex = new RegExp(`\\$\\{${key}\\}`, 'g')
        const bareRegex = new RegExp(`\\$${key}(?![A-Za-z0-9_])`, 'g')
        result = result.replace(bracedRegex, () => val).replace(bareRegex, () => val)
      }
      return result
    },
    [variables]
  )

  const value = useMemo(
    () => ({
      variables,
      defaults,
      customKeys,
      setVariable,
      addVariable,
      removeVariable,
      resetVariables,
      substitute,
      hasCustomizations,
      activeCount
    }),
    [
      variables,
      defaults,
      customKeys,
      setVariable,
      addVariable,
      removeVariable,
      resetVariables,
      substitute,
      hasCustomizations,
      activeCount
    ]
  )

  return <RunbookContext value={value}>{children}</RunbookContext>
}

const noop = () => {
  // no-op fallback when used outside provider
}

const noopAddVariable = (): string | null => null

/** Hook to consume runbook environment parameters anywhere inside the article */
export const useRunbookVariables = () => {
  const context = use(RunbookContext)
  if (!context) {
    // Safe fallback when used outside RunbookProvider
    return {
      variables: {},
      defaults: {},
      customKeys: [],
      setVariable: noop,
      addVariable: noopAddVariable,
      removeVariable: noop,
      resetVariables: noop,
      substitute: (t: string) => t,
      hasCustomizations: false,
      activeCount: 0
    }
  }
  return context
}

/**
 * Top-of-article interactive input bar allowing readers to customize
 * $NAMESPACE, $AWS_REGION, $CLUSTER_NAME, etc., dynamically updating code blocks.
 */
export const RunbookVariablesBar = ({ className }: { className?: string }) => {
  const {
    variables,
    defaults,
    customKeys,
    setVariable,
    addVariable,
    removeVariable,
    resetVariables,
    hasCustomizations,
    activeCount
  } = useRunbookVariables()

  const [isExpanded, setIsExpanded] = useState(true)
  const [isAddingNew, setIsAddingNew] = useState(false)
  const [newKey, setNewKey] = useState('')
  const [newVal, setNewVal] = useState('')

  // If article has no detected variables, keep bar hidden unless reader wants to add one
  if (activeCount === 0 && !isAddingNew) {
    return (
      <div className={cn('mb-4', className)}>
        <Button variant='ghost' size='sm' className='-ml-3' onClick={() => setIsAddingNew(true)}>
          <SlidersHorizontal />
          Swap your own values into the code
        </Button>
      </div>
    )
  }

  const handleAddNewSubmit = (e: SyntheticEvent) => {
    e.preventDefault()
    if (!newKey.trim()) return
    const addedKey = addVariable(newKey, newVal)
    if (!addedKey) {
      toast.error('Variable name must start with a letter (A-Z, 0-9, _)')
      return
    }
    setNewKey('')
    setNewVal('')
    setIsAddingNew(false)
    toast.success(`$${addedKey} added`)
  }

  return (
    <Frame as='section' aria-label='Your values' className={cn('mb-8', className)}>
      <div className='flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5'>
        <div className='flex min-w-0 items-center gap-3'>
          <IconTile icon={SlidersHorizontal} />
          <div>
            <h2 className='text-lg leading-snug font-semibold'>Your values</h2>
            <p className='text-muted-foreground text-sm'>
              {activeCount} {activeCount === 1 ? 'variable' : 'variables'}
              {hasCustomizations && ', customized'}
            </p>
          </div>
        </div>
        <div className='flex items-center gap-1'>
          {hasCustomizations && (
            <Button
              variant='ghost'
              size='sm'
              onClick={resetVariables}
              title='Reset values to the article defaults'
            >
              <RefreshCw />
              Reset
            </Button>
          )}
          <Button
            variant='ghost'
            size='icon'
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Collapse values' : 'Expand values'}
          >
            {isExpanded ? <ChevronUp /> : <ChevronDown />}
          </Button>
        </div>
      </div>

      {isExpanded && (
        <div className='border-border space-y-4 border-t p-4 sm:p-5'>
          <p className='text-muted-foreground'>
            Type your own values below. Every command, manifest and config on this page updates
            before you copy it.
          </p>

          <div className='grid gap-3 sm:grid-cols-2'>
            {Object.entries(variables).map(([key, val]) => {
              const isModified = val !== defaults[key]

              return (
                <div key={key}>
                  <label htmlFor={`runbook-${key}`} className='mb-1 block font-mono text-sm'>
                    ${key}
                  </label>
                  <div className='relative'>
                    <Input
                      id={`runbook-${key}`}
                      type='text'
                      value={val}
                      onChange={(e) => setVariable(key, e.target.value)}
                      placeholder={defaults[key] ?? 'value'}
                      className={cn(
                        'font-mono',
                        isModified && 'border-primary',
                        customKeys.includes(key) && 'pr-11'
                      )}
                    />
                    {customKeys.includes(key) && (
                      <button
                        type='button'
                        onClick={() => removeVariable(key)}
                        title='Remove value'
                        aria-label={`Remove ${key}`}
                        className='text-muted-foreground hover:text-foreground absolute top-0 right-0 flex size-11 cursor-pointer items-center justify-center'
                      >
                        <X className='size-4' />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {isAddingNew ? (
            <form onSubmit={handleAddNewSubmit} className='flex flex-col gap-2 sm:flex-row'>
              <Input
                type='text'
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder='NAME'
                aria-label='Variable name'
                className='font-mono'
              />
              <Input
                type='text'
                value={newVal}
                onChange={(e) => setNewVal(e.target.value)}
                placeholder='value'
                aria-label='Variable value'
                className='font-mono'
              />
              <Button type='submit'>Add</Button>
              <Button variant='ghost' onClick={() => setIsAddingNew(false)}>
                Cancel
              </Button>
            </form>
          ) : (
            <Button variant='outline' size='sm' onClick={() => setIsAddingNew(true)}>
              <Plus />
              Add a variable
            </Button>
          )}
        </div>
      )}
    </Frame>
  )
}

export default RunbookVariablesBar

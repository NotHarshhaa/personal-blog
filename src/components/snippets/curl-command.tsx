'use client'

import { CheckIcon, CopyIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

type CurlCommandProps = {
  command: string
  hint?: string
}

const CurlCommand = ({ command, hint }: CurlCommandProps) => {
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    const timeoutId = setTimeout(() => setIsCopied(false), 2000)
    return () => clearTimeout(timeoutId)
  }, [isCopied])

  const handleCopy = () => {
    void navigator.clipboard.writeText(command)
    setIsCopied(true)
    toast.success('curl command copied to clipboard')
  }

  return (
    <div>
      <div className='bg-muted/60 flex items-center gap-2 rounded-xl py-1.5 pr-1.5 pl-4'>
        <code className='min-w-0 flex-1 overflow-x-auto py-2 font-mono text-sm whitespace-pre'>
          {command}
        </code>
        <Button
          variant='ghost'
          size='icon'
          onClick={handleCopy}
          aria-label='Copy curl command to clipboard'
          title='Copy'
        >
          {isCopied ? <CheckIcon className='text-primary' /> : <CopyIcon />}
        </Button>
      </div>
      {hint && <p className='text-muted-foreground mt-2 text-sm'>{hint}</p>}
    </div>
  )
}

export default CurlCommand

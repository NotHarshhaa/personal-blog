'use client'

import { CheckIcon, CopyIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

type CopyRawButtonProps = {
  text: string
  label?: string
  variant?: 'default' | 'outline' | 'secondary' | 'ghost'
  className?: string
  successMessage?: string
}

const CopyRawButton = ({
  text,
  label = 'Copy',
  variant = 'outline',
  className,
  successMessage = 'Snippet copied to clipboard'
}: CopyRawButtonProps) => {
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    const timeoutId = setTimeout(() => setIsCopied(false), 2000)
    return () => clearTimeout(timeoutId)
  }, [isCopied])

  const handleCopy = () => {
    void navigator.clipboard.writeText(text)
    setIsCopied(true)
    toast.success(successMessage)
  }

  return (
    <Button
      type='button'
      variant={variant}
      size='sm'
      onClick={handleCopy}
      className={className}
      aria-label={`${label} snippet to clipboard`}
    >
      {isCopied ? <CheckIcon className='text-primary' /> : <CopyIcon />}
      <span>{isCopied ? 'Copied' : label}</span>
    </Button>
  )
}

export default CopyRawButton

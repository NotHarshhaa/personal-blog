'use client'

import { Loader2Icon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { useAction } from 'next-safe-action/hooks'
import { useState } from 'react'

import { deleteAccountAction } from '@/actions/delete-account-action'
import { Frame } from '@/components/frame'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Input,
  Label,
  toast
} from '@/components/ui'

const Danger = () => {
  const [value, setValue] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [checked, setChecked] = useState(false)
  const router = useRouter()
  const action = useAction(deleteAccountAction, {
    onSuccess: async () => {
      setIsOpen(false)
      toast.success('Your account has been deleted')
      await signOut({ redirect: false })
      router.push('/')
      router.refresh()
    },
    onError: ({ error }) => {
      toast.error(error.serverError ?? 'Failed to delete account')
    }
  })

  const handleDeleteAccount = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (value !== 'delete my account') {
      toast.error('Please type "delete my account" to continue')
      return
    }
    if (!checked) {
      toast.error('Please confirm the checkbox to continue')
      return
    }

    await action.executeAsync()
  }

  return (
    <Frame as='section' className='border-destructive/30 p-5 sm:p-6'>
      <h2 className='text-xl font-semibold'>Delete account</h2>
      <p className='text-muted-foreground mt-1'>
        This permanently removes your profile, all your posts and comments, your likes and social
        data, and your settings. It cannot be undone.
      </p>
      <div className='mt-5'>
        <AlertDialog
          open={isOpen}
          onOpenChange={(open) => {
            setIsOpen(open)
            if (!open) {
              setValue('')
              setChecked(false)
            }
          }}
        >
          <AlertDialogTrigger asChild>
            <Button
              variant='destructive'
              onClick={() => {
                setIsOpen(true)
              }}
            >
              Delete my account
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className='max-w-md'>
            <form onSubmit={handleDeleteAccount} className='space-y-5'>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your account and remove
                  your data from our database.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className='flex flex-col gap-3'>
                <Label htmlFor='confirm' className='text-sm font-medium'>
                  Type <span className='text-destructive font-semibold'>delete my account</span> to
                  continue:
                </Label>
                <Input
                  type='text'
                  id='confirm'
                  onChange={(e) => {
                    setValue(e.target.value)
                  }}
                  required
                  className='border-destructive/50 focus-visible:ring-destructive'
                  placeholder='delete my account'
                />
                <label className='mt-1 flex cursor-pointer items-center gap-2.5 text-sm'>
                  <input
                    type='checkbox'
                    checked={checked}
                    onChange={(e) => setChecked(e.target.checked)}
                    className='accent-destructive size-4 cursor-pointer'
                  />
                  <span>I understand this action is irreversible</span>
                </label>
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel
                  onClick={() => {
                    setIsOpen(false)
                    setValue('')
                    setChecked(false)
                  }}
                >
                  Cancel
                </AlertDialogCancel>
                <Button
                  variant='destructive'
                  type='submit'
                  disabled={value !== 'delete my account' || !checked || action.isExecuting}
                >
                  {action.isExecuting && <Loader2Icon className='animate-spin' />}
                  Yes, delete everything
                </Button>
              </AlertDialogFooter>
            </form>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Frame>
  )
}

export default Danger

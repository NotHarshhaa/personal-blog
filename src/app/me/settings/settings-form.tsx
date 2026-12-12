'use client'

import type { User } from '@/db/schema'
import type { z } from 'zod'

import { zodResolver } from '@hookform/resolvers/zod'
import {
  GitBranch,
  LinkIcon,
  Loader2Icon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
  UserIcon,
  X
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAction } from 'next-safe-action/hooks'
import { useTheme } from 'next-themes'
import { useForm, useWatch } from 'react-hook-form'

import { updateUserSchema } from '@/actions/schema'
import { updateUserAction } from '@/actions/update-user-action'
import { Frame } from '@/components/frame'
import { pillClass } from '@/components/section'
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Textarea,
  toast
} from '@/components/ui'

type SettingsFormProps = {
  user: User
}

const themeOptions = [
  { value: 'system', label: 'System', icon: <MonitorIcon className='size-4' /> },
  { value: 'light', label: 'Light', icon: <SunIcon className='size-4' /> },
  { value: 'dark', label: 'Dark', icon: <MoonIcon className='size-4' /> }
]

type SettingsFormValues = z.infer<typeof updateUserSchema>

const SettingsForm = (props: SettingsFormProps) => {
  const { user } = props
  const { name, image, bio, github, twitter, linkedin, theme } = user
  const router = useRouter()
  const { setTheme } = useTheme()
  const action = useAction(updateUserAction, {
    onSuccess: ({ input }) => {
      form.reset(input)
      toast.success('Settings saved')
      router.refresh()
    },
    onError: ({ error }) => {
      const validationMessage =
        error.validationErrors?.name?.[0] ??
        error.validationErrors?.image?.[0] ??
        error.validationErrors?.bio?.[0] ??
        error.validationErrors?.github?.[0] ??
        error.validationErrors?.twitter?.[0] ??
        error.validationErrors?.linkedin?.[0] ??
        error.validationErrors?.theme?.[0]

      toast.error(error.serverError ?? validationMessage ?? 'Failed to save settings')
    }
  })

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      name: name,
      image: image ?? '',
      bio: bio ?? '',
      github: github ?? '',
      twitter: twitter ?? '',
      linkedin: linkedin ?? '',
      theme: theme === 'light' || theme === 'dark' || theme === 'system' ? theme : 'system'
    }
  })

  const preview = useWatch({ control: form.control })
  const isDirty = form.formState.isDirty

  // Empty strings in the form are real values — preview them as-is so
  // clearing a field is reflected immediately instead of falling back.
  const displayImage = preview.image ?? image ?? ''
  const displayName = preview.name ?? name
  const displayBio = preview.bio ?? bio ?? ''

  const onSubmit = async (values: SettingsFormValues) => {
    await action.executeAsync(values)
  }

  return (
    <Frame>
      <Form {...form}>
        <form id='settings-form' onSubmit={form.handleSubmit(onSubmit)}>
          <div className='space-y-5 p-5 sm:p-6'>
            <h2 className='text-xl font-semibold'>Profile</h2>

            <div className='flex flex-col items-center gap-6 md:flex-row md:items-start md:gap-8'>
              {/* Live preview card */}
              <div className='bg-muted/50 w-full max-w-xs shrink-0 rounded-2xl p-5 md:w-52'>
                <div className='flex flex-col items-center gap-3'>
                  <Avatar className='size-20 rounded-2xl sm:size-24'>
                    <AvatarImage src={displayImage} width={96} height={96} alt={displayName} />
                    <AvatarFallback className='bg-muted'>
                      <UserIcon className='text-muted-foreground size-8 sm:size-10' />
                    </AvatarFallback>
                  </Avatar>
                  <div className='text-center'>
                    <div className='font-heading text-foreground text-base font-semibold tracking-tight sm:text-lg'>
                      {displayName}
                    </div>
                    <div className='text-muted-foreground mt-1 max-w-xs text-sm'>
                      {displayBio.length > 0 ? displayBio : 'No bio yet.'}
                    </div>
                  </div>
                </div>
              </div>

              <div className='grid w-full flex-1 grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2'>
                <FormField
                  control={form.control}
                  name='name'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-sm font-medium'>Name</FormLabel>
                      <FormControl>
                        <Input type='text' id='name' placeholder='Your name' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='image'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-sm font-medium'>Avatar image URL</FormLabel>
                      <FormControl>
                        <Input
                          type='url'
                          id='image'
                          placeholder='https://example.com/avatar.jpg'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='bio'
                  render={({ field }) => (
                    <FormItem className='md:col-span-2'>
                      <FormLabel className='text-sm font-medium'>Bio</FormLabel>
                      <FormControl>
                        <Textarea
                          id='bio'
                          placeholder='Tell us about yourself...'
                          className='min-h-[100px] resize-y'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>

          <div className='bg-border h-px w-full' role='separator' />

          <div className='space-y-5 p-5 sm:p-6'>
            <h2 className='text-xl font-semibold'>Social links</h2>

            <div className='grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3'>
              <FormField
                control={form.control}
                name='github'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='flex items-center gap-2 text-sm font-medium'>
                      <GitBranch className='size-4' />
                      GitHub
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='url'
                        id='github'
                        placeholder='https://github.com/username'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='twitter'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='flex items-center gap-2 text-sm font-medium'>
                      <X className='size-4' />
                      Twitter
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='url'
                        id='twitter'
                        placeholder='https://twitter.com/username'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='linkedin'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='flex items-center gap-2 text-sm font-medium'>
                      <LinkIcon className='size-4' />
                      LinkedIn
                    </FormLabel>
                    <FormControl>
                      <Input
                        type='url'
                        id='linkedin'
                        placeholder='https://linkedin.com/in/username'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className='bg-border h-px w-full' role='separator' />

          <div className='space-y-4 p-5 sm:p-6'>
            <h2 className='text-xl font-semibold'>Appearance</h2>

            <FormField
              control={form.control}
              name='theme'
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-sm font-medium'>Theme preference</FormLabel>
                  <div className='mt-1 flex flex-wrap gap-2'>
                    {themeOptions.map((opt) => {
                      const isActive = field.value === opt.value
                      return (
                        <button
                          key={opt.value}
                          type='button'
                          onClick={() => {
                            field.onChange(opt.value)
                            setTheme(opt.value)
                          }}
                          aria-pressed={isActive}
                          className={pillClass(isActive)}
                        >
                          {opt.icon}
                          <span>{opt.label}</span>
                        </button>
                      )
                    })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className='border-border bg-card sticky bottom-0 z-10 flex items-center justify-between gap-3 rounded-b-2xl border-t px-5 py-4 sm:px-6'>
            <p className={isDirty ? 'text-warning font-medium' : 'text-muted-foreground'}>
              {isDirty ? 'Unsaved changes' : 'All changes saved'}
            </p>
            <Button type='submit' disabled={action.isExecuting}>
              {action.isExecuting && <Loader2Icon className='animate-spin' />}
              Save changes
            </Button>
          </div>
        </form>
      </Form>
    </Frame>
  )
}

export default SettingsForm

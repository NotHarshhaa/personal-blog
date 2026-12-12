import type { Metadata } from 'next'

import { redirect } from 'next/navigation'

import PageHeader from '@/components/page-header'
import { getCurrentUser } from '@/lib/auth'

import Danger from './danger'
import SettingsForm from './settings-form'

const title = 'Settings'
const description = 'Manage your account settings'

export const metadata: Metadata = {
  title,
  description
}

const SettingsPage = async () => {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login?redirect=/me/settings')
  }

  const memberSince = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  })

  return (
    <div className='mx-auto max-w-3xl space-y-6'>
      <PageHeader
        title={title}
        description={`Signed in as ${user.email}. Member since ${memberSince}.`}
        className='mb-8 sm:mb-8'
      />
      <SettingsForm
        user={{
          ...user,
          createdAt: new Date(user.createdAt),
          updatedAt: new Date(user.updatedAt),
          github: user.github,
          twitter: user.twitter,
          linkedin: user.linkedin,
          theme: user.theme
        }}
      />
      <Danger />
    </div>
  )
}

export default SettingsPage

import type { Metadata } from 'next'

import { Frame } from '@/components/frame'
import PageHeader from '@/components/page-header'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How we handle your data at DevOps, Cloud & AI Space.'
}

const PrivacyPage = () => (
  <div className='mx-auto max-w-3xl'>
    <PageHeader
      title='Privacy policy'
      description='Your privacy is important to us. This policy explains what information we collect, how we use it, and your rights.'
    />
    <Frame className='space-y-8 p-5 sm:p-8'>
      <section>
        <h2 className='mb-2 text-xl font-semibold'>1. What data we collect</h2>
        <ul className='text-muted-foreground list-disc space-y-1 pl-5'>
          <li>Account info (name, email, profile image, social links)</li>
          <li>Posts, comments, and likes you create</li>
          <li>Login and authentication data (via Google or other providers)</li>
          <li>Usage data (e.g., page visits, device info, cookies)</li>
        </ul>
      </section>
      <section>
        <h2 className='mb-2 text-xl font-semibold'>2. How we use your data</h2>
        <ul className='text-muted-foreground list-disc space-y-1 pl-5'>
          <li>To provide and improve our blog platform</li>
          <li>To personalize your experience</li>
          <li>To keep your account secure</li>
          <li>To communicate with you about updates or support</li>
        </ul>
      </section>
      <section>
        <h2 className='mb-2 text-xl font-semibold'>3. Third-party services</h2>
        <p className='text-muted-foreground'>
          We use third-party services (like Google for login) that may collect data according to
          their own privacy policies.
        </p>
      </section>
      <section>
        <h2 className='mb-2 text-xl font-semibold'>4. Cookies</h2>
        <p className='text-muted-foreground'>
          We use cookies to keep you logged in and to analyze site usage. You can control cookies in
          your browser settings.
        </p>
      </section>
      <section>
        <h2 className='mb-2 text-xl font-semibold'>5. Your rights</h2>
        <ul className='text-muted-foreground list-disc space-y-1 pl-5'>
          <li>You can update or delete your account at any time in settings</li>
          <li>You can contact us to request data deletion or for any privacy concerns</li>
        </ul>
      </section>
      <section>
        <h2 className='mb-2 text-xl font-semibold'>6. Contact</h2>
        <p className='text-muted-foreground'>
          If you have questions or concerns about your privacy, email us at{' '}
          <a
            href='mailto:harshhaa03@gmail.com'
            className='text-primary underline underline-offset-2'
          >
            harshhaa03@gmail.com
          </a>
          .
        </p>
      </section>
      <div className='border-border text-muted-foreground border-t pt-4 text-sm'>
        Last updated: {new Date().getFullYear()}
      </div>
    </Frame>
  </div>
)

export default PrivacyPage

import { Frame } from '@/components/frame'
import NewsletterForm from '@/components/newsletter-form'

export const NewsletterCard = () => (
  <Frame
    as='section'
    aria-labelledby='newsletter-title'
    className='grid gap-6 p-6 sm:p-8 lg:grid-cols-2 lg:items-center lg:gap-14'
  >
    <div>
      <h2 id='newsletter-title' className='text-2xl leading-tight font-semibold sm:text-3xl'>
        Get the next write-up by email
      </h2>
      <p className='text-muted-foreground mt-3'>
        Hands-on notes every two weeks on Kubernetes clustering, Terraform GitOps, distributed ML
        infrastructure, zero-downtime deployments and low-latency LLMOps. No marketing fluff.
      </p>
    </div>
    <NewsletterForm />
  </Frame>
)

export default NewsletterCard

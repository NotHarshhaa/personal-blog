import NewsletterForm from '@/components/newsletter-form'

export const NewsletterCard = () => (
  <section
    aria-labelledby='newsletter-title'
    className='panel grid gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-2 lg:items-end lg:gap-14 lg:p-12'
  >
    <div>
      <h2 id='newsletter-title' className='text-3xl leading-[1.08] font-semibold sm:text-5xl'>
        Get the next write-up by email
      </h2>
      <p className='text-muted-foreground mt-5 text-lg'>
        Hands-on notes every two weeks on Kubernetes clustering, Terraform GitOps, distributed ML
        infrastructure, zero-downtime deployments and low-latency LLMOps. No marketing fluff.
      </p>
    </div>
    <NewsletterForm />
  </section>
)

export default NewsletterCard

import type { Metadata } from 'next'

import { CheckIcon, CpuIcon, FileCode2Icon, LayersIcon, TerminalIcon } from 'lucide-react'
import Link from 'next/link'

import { Frame } from '@/components/frame'
import NewsletterCard from '@/components/newsletter-card'
import PageHeader from '@/components/page-header'
import { IconTile, Section, tagClass } from '@/components/section'
import { buttonVariants } from '@/components/ui'
import { getCurrentUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'AI, Cloud & DevOps Dispatch',
  description:
    'Bi-weekly technical engineering dispatch covering AI agents, MCP, production RAG, distributed LLMOps, Kubernetes clustering, and Terraform GitOps.'
}

const TOPIC_PILLARS = [
  {
    title: 'Kubernetes & Bare-Metal Orchestration',
    icon: LayersIcon,
    description:
      'In-depth cluster topologies, Cilium eBPF service mesh, multi-tenant RBAC, and high-performance container runtimes for production workloads.',
    tags: ['Cilium', 'eBPF', 'K8s', 'Containerd']
  },
  {
    title: 'Infrastructure as Code & GitOps',
    icon: FileCode2Icon,
    description:
      'Enterprise Terraform and OpenTofu module architecture, zero-drift pipelines, policy-as-code, and automated multi-cluster GitOps with ArgoCD.',
    tags: ['Terraform', 'OpenTofu', 'ArgoCD', 'GitOps']
  },
  {
    title: 'Distributed LLMOps & AI Infrastructure',
    icon: CpuIcon,
    description:
      'High-throughput model serving with vLLM, speculative decoding, KV-cache quantization, TensorRT-LLM, and distributed training cluster setups.',
    tags: ['vLLM', 'Triton', 'GPU Clusters', 'Quantization']
  },
  {
    title: 'Production SRE & Outage Post-Mortems',
    icon: TerminalIcon,
    description:
      'Raw technical analysis of real-world infrastructure failures, cascading network outages, high-cardinality telemetry, and zero-downtime migrations.',
    tags: ['SRE', 'Post-Mortems', 'Prometheus', 'Resilience']
  }
]

const SAMPLE_ISSUES = [
  {
    edition: 'Edition 24',
    date: 'Latest issue',
    title: 'Designing Multi-Region Active-Active Kubernetes with Cilium ClusterMesh',
    readTime: '12 min read',
    category: 'Networking',
    summary:
      'How to connect isolated VPCs across AWS and GCP using eBPF wireguard routing, global service load balancing, and resilient cross-region state sync.'
  },
  {
    edition: 'Edition 23',
    date: 'Previous issue',
    title: 'High-Throughput LLM Serving: Benchmarking vLLM vs. TensorRT-LLM on H100s',
    readTime: '15 min read',
    category: 'LLMOps',
    summary:
      'Practical throughput vs. time-to-first-token (TTFT) trade-offs, continuous batching efficiency, PagedAttention cache layout, and FP8 quantization numbers.'
  },
  {
    edition: 'Edition 22',
    date: 'Archive',
    title: 'Zero-Downtime Database Schema Migrations: The Expand-Contract Playbook',
    readTime: '9 min read',
    category: 'Database',
    summary:
      'How to alter high-concurrency PostgreSQL tables with billions of rows without lock contention or downtime using dual-writes and ghost tables.'
  }
]

const GUARANTEES = [
  {
    title: 'Strictly technical',
    description:
      'No marketing fluff, sponsored placement junk, or generic listicles. Every issue contains real configuration, code, and system diagrams.'
  },
  {
    title: 'Every two weeks',
    description:
      'Delivered directly to your inbox every second Tuesday at 09:00 UTC. Never excessive emails or sudden spam blasts.'
  },
  {
    title: 'No trackers',
    description:
      'No creepy cross-site ad trackers or telemetry beacons. One-click unsubscribe link included in the header and footer of every single email.'
  }
]

const NewsletterPage = async () => {
  const user = await getCurrentUser()
  const isAdmin = user?.role === 'admin'

  return (
    <div className='space-y-12 sm:space-y-16'>
      <div>
        <PageHeader
          title='Newsletter'
          description='Bi-weekly deep dives on Kubernetes clustering, Terraform GitOps pipelines, distributed ML infrastructure and low-latency LLMOps, for engineers and systems architects.'
        >
          {isAdmin && (
            <Link href='/admin' className={buttonVariants({ variant: 'outline' })}>
              Open newsletter admin
            </Link>
          )}
        </PageHeader>
        <NewsletterCard />
      </div>

      <Section id='topics' title='What every issue covers'>
        <ul className='grid gap-4 sm:grid-cols-2'>
          {TOPIC_PILLARS.map((pillar) => (
            <li key={pillar.title}>
              <Frame className='h-full p-5 sm:p-6'>
                <IconTile icon={pillar.icon} />
                <h3 className='mt-4 text-lg font-semibold'>{pillar.title}</h3>
                <p className='text-muted-foreground mt-1'>{pillar.description}</p>
                <div className='mt-4 flex flex-wrap gap-1.5'>
                  {pillar.tags.map((tag) => (
                    <span key={tag} className={tagClass}>
                      {tag}
                    </span>
                  ))}
                </div>
              </Frame>
            </li>
          ))}
        </ul>
      </Section>

      <Section id='sample-issues' title='Sample issues'>
        <ul className='grid gap-4 md:grid-cols-3'>
          {SAMPLE_ISSUES.map((issue) => (
            <li key={issue.edition}>
              <Frame className='flex h-full flex-col p-5'>
                <p className='text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-sm'>
                  <span>
                    <span className='text-foreground font-medium'>{issue.edition}</span>,{' '}
                    {issue.date.toLowerCase()}
                  </span>
                  <span className={tagClass}>{issue.category}</span>
                </p>
                <h3 className='mt-3 text-lg leading-snug font-semibold'>{issue.title}</h3>
                <p className='text-muted-foreground mt-2 mb-4'>{issue.summary}</p>
                <p className='text-muted-foreground mt-auto text-sm'>{issue.readTime}</p>
              </Frame>
            </li>
          ))}
        </ul>
      </Section>

      <Section id='promises' title='What to expect'>
        <Frame className='p-5 sm:p-6'>
          <ul className='grid gap-6 md:grid-cols-3'>
            {GUARANTEES.map((item) => (
              <li key={item.title}>
                <h3 className='flex items-center gap-2 text-lg font-semibold'>
                  <CheckIcon aria-hidden className='text-primary size-5 shrink-0' />
                  {item.title}
                </h3>
                <p className='text-muted-foreground mt-1'>{item.description}</p>
              </li>
            ))}
          </ul>
        </Frame>
        <p className='text-muted-foreground mt-5'>
          Have an architecture challenge or a topic request?{' '}
          <a
            href='https://t.me/prodevopsguy'
            target='_blank'
            rel='noopener noreferrer'
            className='text-primary font-medium underline underline-offset-2'
          >
            Message @prodevopsguy on Telegram
          </a>
        </p>
      </Section>
    </div>
  )
}

export default NewsletterPage

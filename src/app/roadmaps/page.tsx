import type { Metadata } from 'next'

import { ArrowRightIcon, CheckIcon, CpuIcon, FileCodeIcon, LayersIcon } from 'lucide-react'
import Link from 'next/link'

import EmptyState from '@/components/empty-state'
import { Frame } from '@/components/frame'
import PageHeader from '@/components/page-header'
import { IconTile, Section, tagClass } from '@/components/section'
import { getPosts } from '@/queries/get-posts'
import { getAllSeries } from '@/queries/get-series'
import { cn } from '@/utils'

export const metadata: Metadata = {
  title: 'DevOps & AI Architecture Roadmaps',
  description:
    'Sequential, end-to-end learning roadmaps and structured series on Kubernetes, Cloud Platform Engineering, MLOps, and Production AI Infrastructure.'
}

type RoadmapTrack = {
  id: string
  title: string
  slug: string
  difficulty: string
  competencies: string[]
  description?: string | null
  posts: Array<{
    id: string
    title: string
    description?: string | null
    tags?: string[]
  }>
}

const PHASE_NAMES = [
  'Architectural foundation',
  'Networking and orchestration',
  'Automation and GitOps deployment',
  'SRE, resilience and observability'
]

const LOCAL_TOOLS = [
  {
    name: 'kind / k3d',
    icon: LayersIcon,
    description:
      'Run multi-node Kubernetes clusters inside Docker containers in seconds. Supports Cilium eBPF installation.',
    command: 'kind create cluster --config k8s.yaml'
  },
  {
    name: 'LocalStack',
    icon: FileCodeIcon,
    description:
      'Emulate AWS services (S3, SQS, IAM, DynamoDB, VPC) on your laptop without AWS credentials or charges.',
    command: 'docker run -p 4566:4566 localstack/localstack'
  },
  {
    name: 'Ollama / vLLM',
    icon: CpuIcon,
    description:
      'Benchmark OpenAI-compatible model serving APIs locally with quantized weights (Q4/AWQ) on consumer GPUs or Apple Silicon.',
    command: 'vllm serve meta-llama/Llama-3-8B'
  }
]

const RoadmapsPage = async () => {
  const { series: dbSeries } = await getAllSeries()
  const { posts: allPosts } = await getPosts()

  // Curate comprehensive tracks from existing posts if series are not yet populated in DB
  const defaultTracks = [
    {
      id: 'k8s-track',
      title: 'Kubernetes & Platform Engineering Roadmap',
      slug: 'kubernetes-platform-engineering',
      difficulty: 'Intermediate to advanced',
      competencies: [
        'Multi-node bare-metal & cloud cluster architecture',
        'Cilium eBPF networking, Ingress controllers & Service Mesh',
        'GitOps CD pipelines with ArgoCD & Kustomize',
        'Production Prometheus/Grafana observability & SLOs'
      ],
      description:
        'Master bare-metal and cloud cluster topologies, production ingress, zero-drift GitOps deployments, and high-availability operations from the ground up.',
      posts: allPosts
        .filter((p) =>
          p.tags.some((t) =>
            ['devops', 'kubernetes', 'cloud', 'platform engineering'].includes(t.toLowerCase())
          )
        )
        .slice(0, 4)
    },
    {
      id: 'ai-infra-track',
      title: 'LLMOps & Production AI Infrastructure Roadmap',
      slug: 'llmops-ai-infrastructure',
      difficulty: 'Advanced',
      competencies: [
        'High-throughput model serving with vLLM & Triton',
        'PagedAttention, continuous batching & speculative decoding',
        'Distributed GPU clustering & multi-node NCCL networking',
        'Quantization (AWQ/GPTQ/FP8) & low-latency inference routing'
      ],
      description:
        'Deep-dive into speculative decoding, continuous batching, distributed multi-GPU training, and low-latency inference serving on modern hardware.',
      posts: allPosts
        .filter((p) =>
          p.tags.some((t) =>
            ['ai', 'mlops', 'llmops', 'genai', 'ai infrastructure'].includes(t.toLowerCase())
          )
        )
        .slice(0, 4)
    }
  ]

  const tracks: RoadmapTrack[] =
    dbSeries.length > 0
      ? dbSeries.map((s, idx) => ({
          id: s.id,
          title: s.title,
          slug: s.slug,
          difficulty: idx % 2 === 0 ? 'Intermediate to advanced' : 'Advanced',
          competencies: [
            'Architectural foundations & core principles',
            'Practical implementation & automated workflows',
            'Performance tuning & enterprise security',
            'Production monitoring, reliability & incident response'
          ],
          description: s.description,
          posts: s.posts.map((p) => ({
            id: p.id,
            title: p.title,
            description: p.description
          }))
        }))
      : defaultTracks
          .filter((t) => t.posts.length > 0)
          .map((t) => ({
            id: t.id,
            title: t.title,
            slug: t.slug,
            difficulty: t.difficulty,
            competencies: t.competencies,
            description: t.description,
            posts: t.posts.map((p) => ({
              id: p.id,
              title: p.title,
              description: p.description
            }))
          }))

  return (
    <div className='space-y-12 sm:space-y-16'>
      <PageHeader
        title='Roadmaps'
        description='Step-by-step learning paths that take you from foundational concepts to multi-region production platforms, without skipping the edge cases or engineering trade-offs.'
      />

      {tracks.length === 0 ? (
        <EmptyState
          title='No roadmaps yet'
          description='No structured tracks have been published so far. Every article is still there to read.'
          actionText='Browse all articles'
          actionHref='/posts'
        />
      ) : (
        tracks.map((track) => (
          <Section
            key={track.id}
            id={track.slug}
            title={track.title}
            description={track.description}
            action={
              <span className='text-muted-foreground flex flex-wrap items-center gap-2'>
                <span className={cn(tagClass, 'bg-primary/10 text-primary')}>
                  {track.difficulty}
                </span>
                {track.posts.length} {track.posts.length === 1 ? 'article' : 'articles'}
              </span>
            }
          >
            <div className='grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start'>
              <ol className='space-y-3'>
                {track.posts.map((post, stepIdx) => (
                  <li key={post.id}>
                    <Link
                      href={`/posts/${post.id}`}
                      className='group border-border bg-card hover:border-primary flex items-start gap-4 rounded-2xl border p-4 transition-colors sm:p-5'
                    >
                      <span
                        aria-hidden
                        className='bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-xl font-semibold tabular-nums'
                      >
                        {stepIdx + 1}
                      </span>
                      <span className='min-w-0 flex-1'>
                        <span className='text-muted-foreground block text-sm'>
                          {PHASE_NAMES[stepIdx] ?? 'Advanced topic'}
                        </span>
                        <span className='font-heading block text-lg leading-snug font-semibold'>
                          {post.title}
                        </span>
                        {post.description && (
                          <span className='text-muted-foreground mt-1 line-clamp-2'>
                            {post.description}
                          </span>
                        )}
                      </span>
                      <ArrowRightIcon
                        aria-hidden
                        className='text-muted-foreground group-hover:text-primary mt-3 size-4 shrink-0 transition-colors max-sm:hidden'
                      />
                    </Link>
                  </li>
                ))}
              </ol>

              <Frame as='aside' className='p-5'>
                <h3 className='font-semibold'>What you will learn</h3>
                <ul className='mt-3 space-y-2.5'>
                  {track.competencies.map((comp) => (
                    <li key={comp} className='flex items-start gap-2.5'>
                      <CheckIcon aria-hidden className='text-primary mt-1 size-4 shrink-0' />
                      {comp}
                    </li>
                  ))}
                </ul>
              </Frame>
            </div>
          </Section>
        ))
      )}

      <Section
        id='practice'
        title='Practice on your own machine'
        description="You don't need a large cloud bill to work through these roadmaps. Every configuration can run in a lightweight local sandbox."
      >
        <ul className='grid gap-4 md:grid-cols-3'>
          {LOCAL_TOOLS.map((tool) => (
            <li key={tool.name} className='min-w-0'>
              <Frame className='flex h-full flex-col p-5'>
                <IconTile icon={tool.icon} />
                <h3 className='mt-4 text-lg font-semibold'>{tool.name}</h3>
                <p className='text-muted-foreground mt-1 mb-4'>{tool.description}</p>
                <code className='bg-muted mt-auto block overflow-x-auto rounded-xl px-3 py-2.5 font-mono text-sm whitespace-nowrap'>
                  {tool.command}
                </code>
              </Frame>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  )
}

export default RoadmapsPage

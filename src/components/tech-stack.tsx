'use client'

import { Cloud, Cpu, Layers, Sparkles, Terminal } from 'lucide-react'
import { useState } from 'react'

import { Frame } from '@/components/frame'
import { pillClass, pillRowClass, Section, tagClass } from '@/components/section'
import { cn } from '@/utils'

type Category = 'All' | 'DevOps & Cloud' | 'AI & LLMOps' | 'Backend & Systems' | 'Architecture'

interface TechItem {
  name: string
  category: Category
  tag: string
  proficiency: string
}

const CATEGORIES: Category[] = [
  'All',
  'DevOps & Cloud',
  'AI & LLMOps',
  'Backend & Systems',
  'Architecture'
]

const TECH_ITEMS: TechItem[] = [
  // DevOps & Cloud
  { name: 'Kubernetes (K8s)', category: 'DevOps & Cloud', tag: 'Core', proficiency: 'Production' },
  { name: 'Terraform (IaC)', category: 'DevOps & Cloud', tag: 'GitOps', proficiency: 'Advanced' },
  {
    name: 'Docker & Podman',
    category: 'DevOps & Cloud',
    tag: 'Containers',
    proficiency: 'Production'
  },
  { name: 'AWS & EKS', category: 'DevOps & Cloud', tag: 'Cloud', proficiency: 'Production' },
  { name: 'ArgoCD & Flux', category: 'DevOps & Cloud', tag: 'GitOps', proficiency: 'Advanced' },
  {
    name: 'Cilium & eBPF',
    category: 'DevOps & Cloud',
    tag: 'Networking',
    proficiency: 'Intermediate'
  },
  {
    name: 'Prometheus & Grafana',
    category: 'DevOps & Cloud',
    tag: 'Observability',
    proficiency: 'Production'
  },
  {
    name: 'Linux Kernel & Systemd',
    category: 'DevOps & Cloud',
    tag: 'OS',
    proficiency: 'Advanced'
  },

  // AI & LLMOps
  { name: 'vLLM Engine', category: 'AI & LLMOps', tag: 'Inference', proficiency: 'Production' },
  {
    name: 'Triton Inference Server',
    category: 'AI & LLMOps',
    tag: 'Serving',
    proficiency: 'Advanced'
  },
  {
    name: 'PagedAttention / MLOps',
    category: 'AI & LLMOps',
    tag: 'LLMOps',
    proficiency: 'Production'
  },
  {
    name: 'PyTorch Distributed',
    category: 'AI & LLMOps',
    tag: 'Framework',
    proficiency: 'Intermediate'
  },
  {
    name: 'HuggingFace Ecosystem',
    category: 'AI & LLMOps',
    tag: 'Models',
    proficiency: 'Advanced'
  },
  {
    name: 'Quantization (AWQ/FP8)',
    category: 'AI & LLMOps',
    tag: 'Optimization',
    proficiency: 'Intermediate'
  },
  {
    name: 'GPU Clusters (NCCL)',
    category: 'AI & LLMOps',
    tag: 'Hardware',
    proficiency: 'Advanced'
  },

  // Backend & Systems
  { name: 'Go (Golang)', category: 'Backend & Systems', tag: 'Systems', proficiency: 'Advanced' },
  { name: 'Python', category: 'Backend & Systems', tag: 'Scripting', proficiency: 'Production' },
  {
    name: 'Bash & Shell scripting',
    category: 'Backend & Systems',
    tag: 'Automation',
    proficiency: 'Production'
  },
  {
    name: 'PostgreSQL & Drizzle',
    category: 'Backend & Systems',
    tag: 'Data',
    proficiency: 'Production'
  },
  {
    name: 'Redis Cache & Queues',
    category: 'Backend & Systems',
    tag: 'In-Memory',
    proficiency: 'Advanced'
  },
  {
    name: 'gRPC & Protocol Buffers',
    category: 'Backend & Systems',
    tag: 'RPC',
    proficiency: 'Intermediate'
  },
  {
    name: 'TypeScript / Next.js',
    category: 'Backend & Systems',
    tag: 'Fullstack',
    proficiency: 'Advanced'
  },

  // Architecture
  {
    name: 'Zero-Downtime Blue/Green',
    category: 'Architecture',
    tag: 'Deployment',
    proficiency: 'Production'
  },
  {
    name: 'SLO / SLA Engineering',
    category: 'Architecture',
    tag: 'Reliability',
    proficiency: 'Production'
  },
  {
    name: 'Distributed Consensus',
    category: 'Architecture',
    tag: 'Systems',
    proficiency: 'Advanced'
  },
  {
    name: 'Zero-Trust Security',
    category: 'Architecture',
    tag: 'InfraSec',
    proficiency: 'Advanced'
  }
]

const CATEGORY_ICONS: Record<Category, React.ComponentType<{ className?: string }>> = {
  All: Layers,
  'DevOps & Cloud': Cloud,
  'AI & LLMOps': Sparkles,
  'Backend & Systems': Terminal,
  Architecture: Cpu
}

const PROFICIENCY_CLASS: Record<TechItem['proficiency'], string> = {
  Production: 'bg-primary/10 text-primary'
}

export const TechStack = ({ className }: { className?: string }) => {
  const [activeCategory, setActiveCategory] = useState<Category>('All')

  const filteredItems =
    activeCategory === 'All'
      ? TECH_ITEMS
      : TECH_ITEMS.filter((item) => item.category === activeCategory)

  return (
    <Section
      id='stack'
      title='Tools I write about'
      description='Architecture and tooling, with how far I have taken each one.'
      className={className}
    >
      <div className={pillRowClass} role='group' aria-label='Filter tools by area'>
        {CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICONS[cat]
          const isSelected = activeCategory === cat
          const count =
            cat === 'All' ? TECH_ITEMS.length : TECH_ITEMS.filter((t) => t.category === cat).length

          return (
            <button
              key={cat}
              type='button'
              onClick={() => setActiveCategory(cat)}
              className={pillClass(isSelected)}
              aria-pressed={isSelected}
            >
              <Icon className='size-4' />
              {cat}
              <span className='tabular-nums opacity-70'>{count}</span>
            </button>
          )
        })}
      </div>

      <Frame className='mt-4 overflow-hidden'>
        <ul className='-mr-px -mb-px grid sm:grid-cols-2 lg:grid-cols-3'>
          {filteredItems.map((tech) => (
            <li
              key={tech.name}
              className='border-border flex items-center justify-between gap-3 border-r border-b px-4 py-3'
            >
              <span className='min-w-0'>
                <span className='block font-medium'>{tech.name}</span>
                <span className='text-muted-foreground block text-sm'>{tech.tag}</span>
              </span>
              <span className={cn(tagClass, 'shrink-0', PROFICIENCY_CLASS[tech.proficiency])}>
                {tech.proficiency}
              </span>
            </li>
          ))}
        </ul>
      </Frame>
    </Section>
  )
}

export default TechStack

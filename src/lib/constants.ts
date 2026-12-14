import { env } from '@/env'

export const SITE_URL =
  env.NODE_ENV === 'production' ? 'https://blog.harshhaareddy.com' : 'http://localhost:3000'

export const SITE_NAME = 'AI, Cloud & DevOps Space'
export const SITE_TITLE = 'AI, Cloud & DevOps Space'
export const SITE_DESCRIPTION =
  'Welcome to Harshhaa AI, Cloud & DevOps Space — tutorials and notes on AI engineering, multi-agent systems, Model Context Protocol (MCP), production RAG, MLOps, LLMOps, cloud computing, and DevOps. Hands-on write-ups on building tool-enabled AI agents, Kubernetes, Terraform, AWS, and the systems that run modern AI.'

export const SITE_TOPICS = [
  'AI Engineering',
  'AI Agents',
  'MCP',
  'RAG',
  'MLOps',
  'LLMOps',
  'Cloud',
  'DevOps'
] as const

export const SITE_KEYWORDS = [
  'blog',
  'ai engineer',
  'ai engineering',
  'ai agents',
  'multi-agent systems',
  'model context protocol',
  'mcp',
  'rag',
  'generative ai',
  'genai',
  'mlops',
  'llmops',
  'ai devops',
  'ai infrastructure',
  'cloud computing',
  'devops',
  'platform engineering',
  'kubernetes',
  'terraform',
  'docker',
  'aws',
  'azure',
  'automation',
  'ci/cd',
  'nextjs blog',
  'tech blog'
]

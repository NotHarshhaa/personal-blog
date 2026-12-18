export type Topic = 'devops' | 'ai' | 'tools'

export const normalizeTag = (tag: string) => tag.toLowerCase().trim()

/** Tags that belong to each topic. Shared by the article filters and the cards. */
export const TOPIC_TAGS: Record<Topic, Set<string>> = {
  ai: new Set([
    'ai',
    'ai / ml',
    'ai engineering',
    'ai agents',
    'ai infrastructure',
    'mcp',
    'rag',
    'gpu',
    'llmops',
    'mlops',
    'genai',
    'productivity'
  ]),
  devops: new Set(['devops', 'awsdevops', 'cloud', 'platform engineering', 'ci/cd', 'automation']),
  tools: new Set([
    'kubernetes',
    'aws',
    'azure',
    'docker',
    'terraform',
    'linux',
    'python',
    'bash',
    'github actions',
    'infrastructure',
    'learning'
  ])
}

export const TOPIC_LABELS: Record<Topic, string> = {
  devops: 'DevOps & Cloud',
  ai: 'AI & LLMOps',
  tools: 'Tools & infra'
}

const AI_WORDS = /\b(ai|agents?|agentic|llms?|genai|gpus?|rag|mcp|mlops)\b/i

/** The topic that most of an article's tags belong to, or the one its title suggests. */
export const getTopic = ({ title, tags = [] }: { title: string; tags?: string[] }): Topic => {
  const count = (topic: Topic) =>
    tags.filter((tag) => TOPIC_TAGS[topic].has(normalizeTag(tag))).length
  let best: Topic = 'ai'
  for (const topic of ['devops', 'tools'] as const) {
    if (count(topic) > count(best)) best = topic
  }
  if (count(best) > 0) return best
  return AI_WORDS.test(title) ? 'ai' : 'devops'
}

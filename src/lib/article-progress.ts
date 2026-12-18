/** The article body, without the parts of the page around it. */
const getArticleElement = () => document.querySelector('.article-body .tiptap')

/**
 * Measures the article text alone, so related posts, comments and the footer
 * do not count. Returns null when there is no article on the page.
 */
export const getArticleProgress = (): number | null => {
  const article = getArticleElement()
  if (!article) return null

  const { top, height } = article.getBoundingClientRect()
  if (height <= 0) return null
  return Math.min(1, Math.max(0, (globalThis.innerHeight - top) / height))
}

export const scrollToArticleProgress = (progress: number) => {
  const article = getArticleElement()
  if (!article) return

  const { top, height } = article.getBoundingClientRect()
  const reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches
  globalThis.scrollTo({
    top: globalThis.scrollY + top + progress * height - globalThis.innerHeight,
    behavior: reduceMotion ? 'instant' : 'smooth'
  })
}

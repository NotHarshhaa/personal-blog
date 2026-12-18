const WORDS_PER_MINUTE = 200

export const getReadingMinutes = (wordCount: number) =>
  Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE))

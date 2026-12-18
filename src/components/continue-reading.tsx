import { getPosts } from '@/queries/get-posts'
import { getReadingMinutes } from '@/utils/get-reading-minutes'

import ContinueReadingList from './continue-reading-list'

/** Articles this reader has started but not finished. */
const ContinueReading = async () => {
  const { posts } = await getPosts()

  return (
    <ContinueReadingList
      posts={posts.map(({ id, title, wordCount }) => ({
        id,
        title,
        minutes: getReadingMinutes(wordCount)
      }))}
    />
  )
}

export default ContinueReading

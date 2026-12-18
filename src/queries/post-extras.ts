import { sql } from 'drizzle-orm'

import { posts } from '@/db/schema'

/** Counts words in the database, so lists can show reading time without loading every article */
export const postExtras = {
  wordCount:
    sql<number>`coalesce(array_length(regexp_split_to_array(btrim(regexp_replace(${posts.content}, '<[^>]*>', ' ', 'g'), E' \n\t\r'), '\\s+'), 1), 0)`.as(
      'word_count'
    )
}

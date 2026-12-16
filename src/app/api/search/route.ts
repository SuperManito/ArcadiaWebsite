import { createFromSource } from 'fumadocs-core/search/server'
import { buildPageIndex } from '@/lib/search-index'
import { source } from '@/lib/source'

// statically cached
export const revalidate = false
export const { staticGET: GET } = createFromSource(source, {
  buildIndex: buildPageIndex,
  search: {
    threshold: 0,
    tolerance: 0,
  },
})

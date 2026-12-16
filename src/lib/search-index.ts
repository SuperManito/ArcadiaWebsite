import type { source } from './source'

export function buildPageIndex(page: (typeof source)['$inferPage']) {
  return {
    title: page.data.title || '',
    description: page.data.description,
    url: page.url,
    id: page.url,
    structuredData: page.data.structuredData,
    tag: page.path.startsWith('(main)')
      ? 'main'
      : page.slugs[0],
  }
}

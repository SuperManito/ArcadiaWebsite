import type { InferPageType } from 'fumadocs-core/source'
import type { BlogAuthor } from '@/lib/blog'
import { llms, loader } from 'fumadocs-core/source'
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons'
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema'
import { defineCollections, defineDocs } from 'fumadocs-mdx/macro'
import { blogPageSchema } from '@/lib/blog'
import { openapi } from '@/lib/openapi'

const docs = defineDocs({
  dir: 'docs',
  docs: {
    schema: pageSchema,
    async: false,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
})

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
  baseUrl: '/docs',
  source: docs.toFumadocsSource(),
  plugins: [
    lucideIconsPlugin(),
    openapi.loaderPlugin(),
  ],
})

export function getPageImageUrl(page: (typeof source)['$inferPage']) {
  const segments = [...page.slugs, 'image.png']
  return {
    segments,
    url: `/${[page.locale, 'og', 'docs', ...segments].filter(Boolean).join('/')}`,
  }
}

export async function getLLMText(page: InferPageType<typeof source>) {
  const processed = await page.data.getText('processed')

  return `# ${page.data.title}

${processed}`
}

export const docsLlms = llms(source, {
  renderPage: async page => `# ${page.data.title} (${page.url})

${await page.data.getText('processed')}`,
})

const blog = defineCollections({
  type: 'doc',
  dir: 'blog',
  schema: blogPageSchema,
  async: false,
})

export const blogSource = loader({
  baseUrl: '/blog',
  source: blog.toFumadocsSource(),
})

export function getBlogImageUrl(page: (typeof blogSource)['$inferPage']) {
  const segments = [...page.slugs, 'image.png']
  return {
    segments,
    url: `/${[page.locale, 'og', 'blog', ...segments].filter(Boolean).join('/')}`,
  }
}

export const blogAuthors: Record<string, BlogAuthor> = {
  SuperManito: {
    name: 'SuperManito',
    title: '维护者',
    url: 'https://github.com/SuperManito',
    image: 'https://avatars.githubusercontent.com/u/68613938',
  },
}

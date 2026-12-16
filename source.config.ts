import { remarkSteps } from 'fumadocs-core/mdx-plugins/remark-steps'
import { defineConfig } from 'fumadocs-mdx/config'
import { highlightThemes } from '@/lib/highlight'

export default defineConfig({
  mdxOptions: {
    // MDX options
    remarkCodeTabOptions: {
      parseMdx: true,
    },
    rehypeCodeOptions: {
      themes: highlightThemes,
    },
    remarkPlugins: [remarkSteps],
  },
})

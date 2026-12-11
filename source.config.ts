import { remarkSteps } from 'fumadocs-core/mdx-plugins/remark-steps'
import { defineConfig } from 'fumadocs-mdx/config'
import { shikiThemes } from '@/lib/shiki'

export default defineConfig({
  mdxOptions: {
    // MDX options
    remarkCodeTabOptions: {
      parseMdx: true,
    },
    rehypeCodeOptions: {
      themes: shikiThemes,
    },
    remarkPlugins: [remarkSteps],
  },
})

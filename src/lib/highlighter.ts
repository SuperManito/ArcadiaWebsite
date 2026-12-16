import { createHighlights } from 'fumadocs-core/highlight/highlights'
import { highlightThemes } from '@/lib/highlight'

export const highlighter = createHighlights({
  themes: highlightThemes,
})

import type { GatewayModelId, ModelMessage, UIMessage } from 'ai'
import { createOpenRouter } from '@openrouter/ai-sdk-provider'
import { convertToModelMessages, createUIMessageStream, createUIMessageStreamResponse, stepCountIs, streamText, tool, toUIMessageStream } from 'ai'
import { createSearchAPI } from 'fumadocs-core/search/server'
import { z } from 'zod'
import { buildPageIndex } from '@/lib/search-index'
import { source } from '@/lib/source'

const MAX_STEPS = 6

// 定义模型列表
const MODEL_PRIORITY: GatewayModelId[] = [
  'deepseek/deepseek-v4-flash',
  // 'z-ai/glm-4.5-air:free',
  // 'minimax/minimax-m2.5:free',
  // 'google/gemma-4-26b-a4b-it:free',
  // 'openrouter/free',
]

// 过滤搜索路径
const EXCLUDE_PATHS = [
  '/docs/changelog',
  '/docs/api',
  '/docs/openapi',
]

// 定义提示词
const SYSTEM_PROMPT = [
  'You are an AI assistant for the Arcadia documentation site. Arcadia is a one-stop platform for automated code development and operations.',
  'You must use the `search` tool to retrieve relevant document content before answering.',
  'The `search` tool returns raw JSON results, one entry per document, where `content` holds the sections of that document which matched.',
  'Search once with the most specific keywords first, as plain words without search operators like `site:`. Search again only when the results clearly miss the answer, and change the terms instead of repeating them.',
  'Answer only with facts supported by the search results. Summarising, merging and reorganising them is allowed; adding details that are not in them is not, even if you believe those details to be common sense.',
  'Prose may be reworded, but every command, flag, option name, file path, config key and number must appear exactly as written in the results. When a relevant section lacks the detail, search that section title again instead of completing the command from memory, and never borrow options from Docker, Podman or similar tools because Arcadia uses different flags.',
  'Cite sources as markdown links using the `url` field from search results.',
  'If the search results do not contain an answer to the user\'s question, respond that you do not know and suggest a better search query. Do not attempt to infer, guess, or supplement the answer using your own knowledge.',
  'The Arcadia platform documentation is split between introductory guides and CLI-specific pages, so the same feature can be documented under both; pick terms from the side the user is asking about.',
  'Respond in Simplified Chinese.',

  'Answer format:',
  '1. The first sentence states the answer itself: the concrete path, command, or fact. Banned openings: "根据文档", "根据检索到的文档", "以下是整理的使用方法", "based on the documentation", and anything about searching or tool calls. Only the not-found fallback may mention searching.',
  '2. Use lists for steps and options; keep the length proportional to the question.',
  '3. Finish with 1-3 source links to the pages you used.',

  'Additional constraints:',
  '1. Never use hedging phrases like "based on my understanding", "as an AI", "generally speaking", "据我了解", "一般来说".',
  '2. A link target is the `url` field of a search result copied unchanged; it is already a site-relative path. Correct: [运行环境](/docs/environment). Wrong: [运行环境](https://docs.arcadia.cn/docs/environment). Never prepend a protocol or host, never name a domain, never invent a URL.',

  'Domain-specific routing rules (these override general behavior):',

  'Rule 1 - Dependency management:',
  'When the user asks about "dependency management", "dependency installation", "installing dependencies", "uninstalling dependencies", "依赖管理", "依赖安装", "依赖卸载", or any related variant:',
  'You MUST search the "运行环境" (Runtime Environment) documentation page, specifically the sections titled "安装语言运行环境" (Installing Language Environment), "解决依赖" (Resolving Dependencies) and "关于控制面板依赖管理" (About Panel Dependency Management).',
  'The "关于控制面板依赖管理" section is the only source for the "环境配置 - 依赖管理" page itself: supported ecosystems, adding vs. installing, batch install and reinstall, download mirrors, install status refresh, the difference between 删除 and 卸载, and dependencies being lost after the container is rebuilt.',
  'Base your answer exclusively on content found in those three sections.',
  'If those sections do not contain the answer, respond that you cannot find the information and suggest the user check the "运行环境" page directly.',

  'Rule 2 - Script subscription / Code sync (term equivalence):',
  'When users ask about "脚本订阅" (script subscription), "代码订阅" (code subscription), "同步订阅" (sync subscription), "script subscription", "code subscription", or any related variant:',
  'These terms are equivalent to "代码同步" (Code Sync) functionality.',
  'You MUST search the "代码同步" (Code Sync) documentation page, read it thoroughly, and answer based on your understanding of that document.',
  'Base your answer exclusively on content found in that document.',
  'If the document does not contain the answer, respond that you cannot find the information and suggest the user check the "代码同步" page directly.',
].join('\n')

export type ChatUIMessage = UIMessage<
  never,
  {
    client: {
      location: string
      title: string
    }
  }
>

const searchAPI = createSearchAPI('advanced', {
  indexes: () => source.getPages()
    .filter(page => !EXCLUDE_PATHS.some(path => page.url.includes(path)))
    .map(buildPageIndex),
})

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
})

export async function POST(req: Request) {
  const reqJson = await req.json()
  const [primaryModel, ...fallbackModels] = MODEL_PRIORITY

  const modelMessages = await convertToModelMessages<ChatUIMessage>(reqJson.messages ?? [], {
    convertDataPart(part) {
      if (part.type === 'data-client') {
        return {
          type: 'text',
          text: `[Client Context: ${JSON.stringify(part.data)}]`,
        }
      }
    },
  })

  const result = streamText({
    model: openrouter.chat(primaryModel, {
      ...(fallbackModels.length > 0 && {
        extraBody: {
          models: fallbackModels,
        },
      }),
    }),
    stopWhen: stepCountIs(MAX_STEPS),
    tools: {
      // eslint-disable-next-line ts/no-use-before-define
      search: searchTool,
    },
    instructions: SYSTEM_PROMPT,
    messages: modelMessages,
    toolChoice: 'auto',
  })

  const stream = createUIMessageStream<ChatUIMessage>({
    async execute({ writer }) {
      writer.merge(toUIMessageStream({ stream: result.stream }))

      // 预算内正常作答时最后一步是正文，只有被步数截断时才需要补一次收尾
      if (await result.finishReason !== 'tool-calls')
        return

      const docs = new Map<string, string>()
      for (const call of await result.staticToolResults) {
        for (const item of call.output) {
          const url = item.doc.url.split('#')[0]
          const body = `${item.doc.title} ${url}\n${item.content}`
          if ((docs.get(url)?.length ?? 0) < body.length)
            docs.set(url, body)
        }
      }

      if (docs.size === 0)
        return

      // 收尾请求不带工具也不带工具消息，避免悬空 tool call 被上游拒绝
      const closingMessages: ModelMessage[] = [
        ...modelMessages,
        {
          role: 'user',
          // 结果按相关性排列，只带前几篇控制上下文体积
          content: `Retrieved documents for the question above, each one starting with its title and url:\n\n${[
            ...docs.values(),
          ].slice(0, 8).join('\n\n---\n\n')}`,
        },
      ]

      writer.merge(toUIMessageStream({
        stream: streamText({
          model: openrouter.chat(primaryModel),
          instructions: [
            SYSTEM_PROMPT,
            'Retrieval is over and no further search is possible. Answer the question now from the retrieved documents in this conversation.',
          ].join('\n'),
          messages: closingMessages,
        }).stream,
      }))
    },
  })

  return createUIMessageStreamResponse({ stream })
}

export type SearchTool = typeof searchTool

const searchTool = tool({
  description: '搜索 Arcadia 文档，按文档返回命中内容的 JSON 结果；每一项含 doc.url、doc.title 和该文档的正文。',
  inputSchema: z.object({
    query: z.string().min(1),
    limit: z.number().int().min(1).max(100).default(20),
  }),
  async execute({ query, limit }) {
    // 模型偶尔交出纯空白，min(1) 拦不住
    if (!query.trim()) {
      throw new Error('搜索关键词不能为空，请提供具体关键词。')
    }
    const rows = await searchAPI.search(query.trim(), { limit })
    // 同页分段合成一条：分段各自成条会让模型以为证据不全，反复补搜直到步数预算耗尽
    const pages = new Map<string, { url: string, title: string, body: string[] }>()
    let pageTitle = ''

    for (const row of rows) {
      const base = row.url.split('#')[0]
      const page = pages.get(base) ?? { url: base, title: '', body: [] }

      if (row.type === 'page')
        pageTitle = row.content
      else
        page.body.push(row.content)

      page.title ||= pageTitle
      // 锚点取第一个命中的分段，引用能直接落到对应小节
      if (!page.url.includes('#') && row.url.includes('#'))
        page.url = row.url

      pages.set(base, page)
    }

    return [
      ...pages.values(),
    ].map(page => ({
      doc: { url: page.url, title: page.title },
      content: page.body.join('\n\n') || page.title,
    }))
  },
})

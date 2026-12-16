'use client'
import type { UseChatHelpers } from '@ai-sdk/react'
import type { ReasoningUIPart, Tool, UIToolInvocation } from 'ai'
import type { ComponentProps, ReactNode } from 'react'
import type { ChatUIMessage, SearchTool } from '@/app/api/chat/route'
import { useChat } from '@ai-sdk/react'
import { AIChatInput, AIChatMessages, AIChatProvider, useAIChat } from '@fumadocs/ai-chat'
import { Presence } from '@radix-ui/react-presence'
import { DefaultChatTransport } from 'ai'
import { cn } from 'cn'
import { ChevronDown, SearchIcon, X } from 'lucide-react'
import {
  createContext,
  use,
  useEffect,
  useEffectEvent,
  useMemo,
  useState,
} from 'react'
import { AnimatedShinyText } from '@/components/ShinyText'
import { highlighter } from '@/lib/highlighter'
import { buttonVariants } from '../ui/button'

const Context = createContext<{
  open: boolean
  setOpen: (open: boolean) => void
  chat: UseChatHelpers<ChatUIMessage>
} | null>(null)

export function AISearchPanelHeader({ className, ...props }: ComponentProps<'div'>) {
  const { setOpen } = useAISearchContext()

  return (
    <div
      className={cn(
        'sticky top-0 flex items-start gap-2 border rounded-xl bg-fd-secondary text-fd-secondary-foreground shadow-sm',
        className,
      )}
      {...props}
    >
      <div className="px-3 py-2 flex-1">
        <p className="text-sm font-medium mb-2">AI 聊天</p>
        <p className="text-xs text-fd-muted-foreground">AI 可能不准确，请核实答案。</p>
      </div>

      <button
        aria-label="关闭"
        tabIndex={-1}
        className={cn(
          buttonVariants({
            size: 'icon-sm',
            color: 'ghost',
            className: 'text-fd-muted-foreground rounded-full',
          }),
        )}
        onClick={() => setOpen(false)}
      >
        <X />
      </button>
    </div>
  )
}

export function AISearchInputActions() {
  const { stop, messages, setMessages } = useChatContext()

  if (messages.length === 0)
    return null

  return (
    <button
      type="button"
      className={cn(
        buttonVariants({
          color: 'secondary',
          size: 'sm',
          className: 'rounded-full',
        }),
      )}
      onClick={() => {
        stop()
        setMessages([])
      }}
    >
      清空聊天
    </button>
  )
}

function LoadingIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className={cn('shrink-0', className)}>
      <g stroke="currentColor">
        <circle cx="12" cy="12" r="9.5" fill="none" strokeLinecap="round" strokeWidth="3">
          <animate attributeName="stroke-dasharray" calcMode="spline" dur="1.5s" keySplines="0.42,0,0.58,1;0.42,0,0.58,1;0.42,0,0.58,1" keyTimes="0;0.475;0.95;1" repeatCount="indefinite" values="0 150;42 150;42 150;42 150" />
          <animate attributeName="stroke-dashoffset" calcMode="spline" dur="1.5s" keySplines="0.42,0,0.58,1;0.42,0,0.58,1;0.42,0,0.58,1" keyTimes="0;0.475;0.95;1" repeatCount="indefinite" values="0;-16;-59;-59" />
        </circle>
        <animateTransform attributeName="transform" dur="2s" repeatCount="indefinite" type="rotate" values="0 12 12;360 12 12" />
      </g>
    </svg>
  )
}

function SearchBlock({ call, live }: { call: UIToolInvocation<SearchTool>, live: boolean }) {
  const hasError = call.state === 'output-error' || call.state === 'output-denied'
  // 停止后不会再有 output，不判 live 这行会一直转
  const isSearching = live && !hasError && !call.output
  const query = (call.input as { query?: string } | undefined)?.query

  return (
    <div className="text-xs border rounded-lg overflow-hidden">
      <div className="flex items-center gap-1.5 px-2.5 py-1.5 text-fd-muted-foreground">
        {isSearching
          ? <LoadingIcon className="size-3" />
          : <SearchIcon className={cn('size-3 shrink-0', hasError && 'text-red-500')} />}
        <span className={cn('font-medium shrink-0', hasError && 'text-red-500')}>
          {hasError
            ? (call.errorText ?? '搜索失败')
            : isSearching
              ? <AnimatedShinyText>正在搜索</AnimatedShinyText>
              : call.output
                ? `${call.output.length} 条搜索结果`
                : '搜索已停止'}
        </span>
        {query && !hasError && (
          <span className="text-fd-muted-foreground/60 truncate min-w-0">
            「
            {query}
            」
          </span>
        )}
      </div>
    </div>
  )
}

function ThinkingBlock({ text, isThinking }: { text: string, isThinking: boolean }) {
  const [expanded, setExpanded] = useState(true)

  useEffect(() => {
    if (!isThinking) {
      const timer = setTimeout(() => setExpanded(false), 300)
      return () => clearTimeout(timer)
    }
  }, [isThinking])

  return (
    <div className="text-xs border rounded-lg overflow-hidden">
      <button
        type="button"
        className="w-full flex items-center gap-1.5 px-2.5 py-1.5 text-fd-muted-foreground hover:bg-fd-muted/40 transition-colors text-left"
        onClick={() => setExpanded(e => !e)}
      >
        {(!isThinking || !!text.trim()) && <ChevronDown className={cn('size-3 shrink-0 transition-transform duration-200', !expanded && '-rotate-90')} />}
        <span className="font-medium">
          {isThinking
            ? <AnimatedShinyText>正在思考</AnimatedShinyText>
            : '已思考'}
        </span>
      </button>
      {expanded && (
        <div className="px-2.5 py-2 border-t text-fd-muted-foreground/70 leading-relaxed whitespace-pre-wrap max-h-40 overflow-y-auto fd-scroll-container">
          {text.trim() || '…'}
        </div>
      )}
    </div>
  )
}

function renderPart(part: ChatUIMessage['parts'][number], live: boolean): ReactNode {
  if (part.type === 'reasoning') {
    const rp = part as ReasoningUIPart
    return <ThinkingBlock text={rp.text} isThinking={rp.state === 'streaming' && live} />
  }

  if (part.type !== 'tool-search')
    return null

  const call = part as UIToolInvocation<Tool>
  if (!call.toolCallId || (Array.isArray(call.output) && call.output.length === 0))
    return null

  return <SearchBlock call={call as UIToolInvocation<SearchTool>} live={live} />
}

export function AISearch({ children }: { children: ReactNode }) {
  const chat = useChat<ChatUIMessage>({
    id: 'search',
    throttle: 40,
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
  })

  return (
    <AIChatProvider chat={chat} renderPart={renderPart} highlighter={highlighter}>
      <ChatBridge chat={chat}>{children}</ChatBridge>
    </AIChatProvider>
  )
}

function ChatBridge({ chat, children }: { chat: UseChatHelpers<ChatUIMessage>, children: ReactNode }) {
  const { open, setOpen } = useAIChat()

  return (
    <Context value={useMemo(() => ({ chat, open, setOpen }), [chat, open, setOpen])}>
      {children}
    </Context>
  )
}

export function AISearchTrigger({
  position = 'default',
  className,
  ...props
}: ComponentProps<'button'> & { position?: 'default' | 'float' }) {
  const { open, setOpen } = useAISearchContext()

  return (
    <button
      data-state={open ? 'open' : 'closed'}
      className={cn(
        position === 'float' && [
          'fixed bottom-4 gap-3 w-24 inset-e-[calc(--spacing(4)+var(--removed-body-scroll-bar-size,0px))] shadow-lg z-20 transition-[translate,opacity]',
          open && 'translate-y-10 opacity-0',
        ],
        className,
      )}
      onClick={() => setOpen(!open)}
      {...props}
    >
      {props.children}
    </button>
  )
}

export function AISearchPanel() {
  const { open, setOpen } = useAISearchContext()
  useHotKey()

  return (
    <>
      <style>
        {`
        @keyframes ask-ai-open {
          from {
            translate: 100% 0;
          }
          to {
            translate: 0 0;
          }
        }
        @keyframes ask-ai-close {
          from {
            width: var(--ai-chat-width);
          }
          to {
            width: 0px;
          }
        }
        .ai-chat-messages .prose-no-margin:empty {
          display: none;
        }`}
      </style>
      <Presence present={open}>
        <div
          data-state={open ? 'open' : 'closed'}
          className="fixed inset-0 z-30 backdrop-blur-xs bg-fd-overlay data-[state=open]:animate-fd-fade-in data-[state=closed]:animate-fd-fade-out lg:hidden"
          onClick={() => setOpen(false)}
        />
      </Presence>
      <Presence present={open}>
        <div
          className={cn(
            'overflow-hidden z-30 bg-fd-card text-fd-card-foreground [--ai-chat-width:400px] 2xl:[--ai-chat-width:460px]',
            'max-lg:fixed max-lg:inset-x-2 max-lg:inset-y-4 max-lg:border max-lg:rounded-2xl max-lg:shadow-xl',
            'lg:sticky lg:top-0 lg:h-dvh lg:border-s lg:ms-auto lg:in-[#nd-docs-layout]:[grid-area:toc] lg:in-[#nd-notebook-layout]:row-span-full lg:in-[#nd-notebook-layout]:col-start-5',
            open
              ? 'animate-fd-dialog-in lg:animate-[ask-ai-open_200ms]'
              : 'animate-fd-dialog-out lg:animate-[ask-ai-close_200ms]',
          )}
        >
          <div className="flex flex-col size-full p-2 lg:p-3 lg:w-(--ai-chat-width)">
            <AISearchPanelHeader />
            <AIChatMessages className="ai-chat-messages flex-1" />
            <AIChatInput className="mt-2" />
            <div className="flex items-center gap-1.5 p-1 empty:hidden">
              <AISearchInputActions />
            </div>
          </div>
        </div>
      </Presence>
    </>
  )
}

export function useHotKey() {
  const { open, setOpen } = useAISearchContext()

  const onKeyPress = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === 'Escape' && open) {
      setOpen(false)
      e.preventDefault()
    }

    if (e.key.toLowerCase() === 'i' && (e.metaKey || e.ctrlKey) && !open) {
      setOpen(true)
      e.preventDefault()
    }
  })

  useEffect(() => {
    window.addEventListener('keydown', onKeyPress)
    return () => window.removeEventListener('keydown', onKeyPress)
  }, [])
}

export function useAISearchContext() {
  return use(Context)!
}

function useChatContext() {
  return use(Context)!.chat
}

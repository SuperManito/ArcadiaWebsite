'use client'
import { cn } from 'cn'
import { useCopyButton } from 'fumadocs-ui/utils/use-copy-button'
import { Check, Copy } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

type Direction = 'TOP' | 'LEFT' | 'BOTTOM' | 'RIGHT'

const directions: Direction[] = ['TOP', 'LEFT', 'BOTTOM', 'RIGHT']
const stepDuration = 1
const stop = (percent: number) => `color-mix(in srgb, var(--color-fd-primary) ${percent}%, transparent)`

const pushAdaptPrompt = `# 目标

在我现有的代码里接入 Arcadia 消息中心，让这段代码也能把通知推送到 Arcadia。这是新增一条推送，不是替换我原有的通知方式：原来发邮件、发短信、发第三方机器人的代码一律保持不动，不要删改，也不要把它们改成走 Arcadia。我要接入的位置可能只是一段发送通知的片段，也可能是一个完整的脚本文件；如果我还没把代码贴给你，先向我要，不要凭空写。

# Arcadia 是什么

Arcadia 是一个开源的代码自动化运维平台，面向脚本编写与运维场景，提供多语言运行环境、定时任务与脚本执行、环境变量、代码同步、监控告警等能力，通过控制面板统一管理；官方以 Docker 容器方式部署，也上架了 1Panel、飞牛 fnOS、iStoreOS 的官方应用商店。它的「消息中心」集中接收平台自身和业务脚本产生的消息，可以在控制面板里统一查看和处理。

# 先读官方文档再动手

- 文档页面：https://arcadia.cool/docs/message ，看「对接消息中心」这一节，里面有 SDK、内部接口、各语言请求示例，以及如何判断代码是否运行在 Arcadia 容器内。
- 便于机器读取的纯文本版：https://arcadia.cool/llms.mdx/docs/message/index.mdx

文档没有写到的接口、字段和参数一律不要编造，也不要用你记忆里其它产品的同名接口来替换。如果你访问不了这两个地址，直接告诉我，我把文档内容贴给你。

# 动手前先确认这三件事

缺哪一项就先问我哪一项，一次问完，不要猜，因为这三点决定用哪种接入方式：

1. 这段代码实际运行在哪里：Arcadia 容器内部（面板的定时任务、代码编辑里运行的脚本，或容器内的任何进程）、同一台宿主机上但在容器之外、还是其它机器或远程服务上。
2. 代码是什么语言和运行时，Node.js 的话用的是 ESM 还是 CommonJS。
3. 允许新增第三方依赖吗。

# 接入方式的优先级

按下面的顺序选，前一种能用就不要用后一种，不要默认走 OpenAPI：

1. SDK —— 代码在 Arcadia 容器内且是 Node.js 时首选。零外部依赖，需 Node.js 18 及以上，只能在容器内使用。目录路径 /arcadia/src/utils/message-sdk：CommonJS 用 require('/arcadia/src/utils/message-sdk')，ESM 必须指到入口文件 await import('/arcadia/src/utils/message-sdk/index.mjs')，因为 Node.js 不支持按目录导入 ESM 模块。调用 push(title, content, type) 返回 true、失败抛出 Error。
2. 内部 HTTP 接口 —— 代码在容器内的其它语言，或不方便引入 SDK 时。POST http://127.0.0.1:5678/api/inner/message/push ，Content-Type 为 application/json，请求体字段是 title、content、type。该接口不做鉴权，但只接受回环地址发起的请求；面板以端口映射对外暴露时，宿主机上的脚本请求它会被拒绝（HTTP 403），这种情况改用第 3 种。
3. OpenAPI —— 只有代码跑在容器之外（宿主机或别的机器）时才用。POST http://面板地址:5678/api/open/message/v1/create ，请求头 api-token 携带令牌，令牌要在控制面板“个人设置 - 令牌管理”页面创建；令牌从环境变量读取，不要写死在代码里。请求体字段与内部接口相同。

用第 2、3 种发请求时，先看我贴的代码里有没有已经能用的 HTTP 请求封装：自己写的 request 函数、项目统一的请求模块，或者已经引入的请求库。有就复用它们，只按 Arcadia 的接口地址、请求头和请求体调用，不要为这次接入再引入新的请求库；确实没有可复用的，再考虑语言自带的请求能力。

# 改代码的要求

- 沿用我原有的语言、代码结构和风格，把推送作为新增代码插在原通知逻辑旁边；具体插在哪一处，不确定就先问我。不要新增框架、配置文件或额外依赖。
- 写成不向外抛出错误的形式：请求整体放进 try/catch，请求异常与推送失败（响应 code 不为 1，message 字段是失败原因）都在函数内部捕获并打印日志，推送失败不得中断主流程。
- 完成后给出完整可运行的代码，并说明它应该运行在哪种执行位置、需要提前准备什么配置。
- 接入做完之后，如果你觉得我原有的通知内容有必要精简或改走 Arcadia，单独问我一句要不要调整，我同意才动。`

export function PushAdaptPromptButton() {
  const [hovered, setHovered] = useState(false)
  const [direction, setDirection] = useState<Direction>('TOP')
  const reduce = useReducedMotion()
  const [checked, onClick] = useCopyButton(() => navigator.clipboard.writeText(pushAdaptPrompt))

  useEffect(() => {
    if (hovered || reduce)
      return
    const timer = setInterval(() => {
      setDirection((prev) => {
        const index = directions.indexOf(prev)
        return directions[(index + 1) % directions.length]
      })
    }, stepDuration * 1000)
    return () => clearInterval(timer)
  }, [hovered, reduce])

  const movingMap: Record<Direction, string> = {
    TOP: `radial-gradient(20.7% 50% at 50% 0%, ${stop(90)} 0%, ${stop(0)} 100%)`,
    LEFT: `radial-gradient(16.6% 43.1% at 0% 50%, ${stop(90)} 0%, ${stop(0)} 100%)`,
    BOTTOM: `radial-gradient(20.7% 50% at 50% 100%, ${stop(90)} 0%, ${stop(0)} 100%)`,
    RIGHT: `radial-gradient(16.2% 41.2% at 100% 50%, ${stop(90)} 0%, ${stop(0)} 100%)`,
  }
  const highlight = `linear-gradient(to right, ${stop(100)} 0%, ${stop(25)} 50%, ${stop(100)} 100%)`

  return (
    <button
      type="button"
      className={cn(
        'relative flex h-min w-fit cursor-pointer items-center justify-center overflow-visible rounded-full border p-px transition-colors duration-500',
        hovered ? 'border-transparent' : 'border-fd-border',
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
    >
      <motion.span
        className="absolute inset-0 z-0 flex-none overflow-hidden rounded-[inherit]"
        style={{ filter: 'blur(2px)', width: '100%', height: '100%' }}
        initial={{ background: movingMap[direction] }}
        animate={{
          background: hovered
            ? [movingMap[direction], highlight]
            : movingMap[direction],
        }}
        transition={{ ease: 'linear', duration: stepDuration }}
      />
      <span className="absolute inset-0.5 z-1 rounded-[100px] bg-fd-background" />
      <span className={cn(
        'z-10 flex items-center gap-2 rounded-[inherit] bg-fd-background px-3.5 py-1.5 text-sm text-fd-foreground',
        '[&_svg]:size-3.5 [&_svg]:text-fd-muted-foreground',
      )}
      >
        {checked
          ? <Check />
          : <Copy />}
        复制给 AI
      </span>
    </button>
  )
}

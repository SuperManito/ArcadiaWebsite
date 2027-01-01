'use client'
import { ArrowRight } from 'lucide-react'
import { useWindowSize } from '../../hooks/useWindowSize'
import Link from '../Link'
import Reveal from '../Reveal'
import Plasma from './Plasma'
import ProductShot from './ProductShot'

export default function HeroSection() {
  const { isMobile } = useWindowSize()

  return (
    <section className="relative isolate -mt-14 min-h-[calc(100vh_+_57px)] w-full overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-[radial-gradient(72%_58%_at_34%_-12%,rgba(37,99,235,0.09),transparent_64%),radial-gradient(56%_48%_at_88%_108%,rgba(37,99,235,0.05),transparent_66%)] mask-[linear-gradient(to_bottom,black_55%,transparent_92%)] [-webkit-mask-image:linear-gradient(to_bottom,black_55%,transparent_92%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-1 mask-[linear-gradient(to_bottom,black_80%,transparent_98%)] [-webkit-mask-image:linear-gradient(to_bottom,black_80%,transparent_98%)]"
      >
        <Plasma
          color="#0070ff"
          speed={0.25}
          direction="forward"
          scale={isMobile ? 1 : 2}
          twist={0}
          wave={isMobile ? 1.5 : 2}
          softness={0.5}
          shine={0}
          brightness={1}
          grain={0}
          fade={0}
          opacity={1}
          mouseInteractive={false}
          intro={false}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-1 bg-[linear-gradient(to_right,rgba(10,10,10,0.6)_0%,rgba(10,10,10,0.28)_34%,transparent_62%)] max-lg:bg-[linear-gradient(to_bottom,rgba(10,10,10,0.5),transparent_55%)]"
      />

      <div className="relative z-2 mx-auto grid min-h-screen w-full max-w-360 grid-cols-1 content-center px-4 pb-12 pt-20 lg:grid-cols-[minmax(0,44%)_minmax(0,56%)] lg:items-center lg:gap-x-14 lg:px-10 lg:pb-20 lg:pt-28">
        <div className="w-full">
          <Reveal y={16} blur={false}>
            <h1 className="text-[clamp(31px,9.6vw,39px)] font-medium leading-[1.06] tracking-[-0.042em] text-balance text-neutral-50 lg:text-[clamp(39px,4.15vw,54px)]">
              <span className="block">一站式</span>
              <span className="mt-1 block">
                <span className="text-blue-400">代码自动化运维</span>
                平台
              </span>
            </h1>
          </Reveal>

          <Reveal delay={0.1} className="mt-5.5 max-w-120">
            <p className="text-[16px] leading-[1.6] tracking-[-0.01em] text-balance text-neutral-400 sm:text-[17px] sm:leading-[1.55]">
              写脚本、跑定时任务、服务托管、健康监测、消息聚合、AI Agent 运行基座，一个面板搞定全流程
            </p>
          </Reveal>

          <Reveal delay={0.16} className="mt-6 border-l-2 border-blue-500/60 pl-3.5 lg:mt-7">
            <p className="text-[13px] leading-[1.75] text-neutral-400 sm:text-sm sm:leading-[1.7]">
              <span className="block xl:inline">内置高质量的企业级后台管理面板，</span>
              界面朴素、动效细腻，既好看又耐用
            </p>
          </Reveal>

          <Reveal delay={0.22} className="mt-8 flex items-center gap-6 lg:mt-10">
            <Link
              to="/docs/quick-start"
              className="group inline-flex h-11 items-center gap-2 rounded-[10px] bg-blue-600 px-5 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_8px_30px_-12px_rgba(37,99,235,0.7)] transition-[background-color,box-shadow] duration-200 hover:bg-blue-500 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_40px_-10px_rgba(37,99,235,0.85)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 active:translate-y-px"
            >
              快速开始
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/docs"
              className="inline-flex h-11 items-center rounded-[10px] px-1 text-sm font-medium text-neutral-300 transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              了解更多
            </Link>
          </Reveal>
        </div>

        <ProductShot />
      </div>
    </section>
  )
}

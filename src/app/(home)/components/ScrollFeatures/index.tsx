import type { ScrollFeatureItem } from './data'
import Reveal from '../Reveal'
import SectionHeading from '../SectionHeading'
import { scrollFeatures } from './data'

function ScrollFeature({ feature, index }: { feature: ScrollFeatureItem, index: number }) {
  const isReversed = index % 2 !== 0

  return (
    <div className={`mb-20 flex flex-col items-center gap-8 last:mb-0 md:mb-32 lg:flex-row lg:gap-20 ${isReversed ? 'lg:flex-row-reverse' : ''}`}>
      <Reveal
        x={isReversed
          ? 28
          : -28}
        className="flex w-full flex-col items-center lg:w-1/2 lg:items-start"
      >
        <div className="mb-3 flex items-center gap-2 text-xs font-medium tracking-wide text-blue-300 lg:mb-4">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-blue-400 shadow-[0_0_10px_2px_rgba(96,165,250,0.5)]" />
          {feature.badge}
        </div>
        <div className="mb-4 bg-gradient-to-b from-white to-neutral-300 bg-clip-text text-center text-2xl font-bold text-transparent sm:text-3xl lg:mb-6 lg:text-left lg:text-4xl">
          {feature.title}
        </div>
        <div className="text-center text-sm leading-relaxed text-neutral-400 sm:text-lg lg:text-left">
          {feature.description}
        </div>
      </Reveal>

      <Reveal
        x={isReversed
          ? -28
          : 28}
        delay={0.12}
        blur={false}
        className="w-full lg:w-1/2"
      >
        <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_24px_70px_-36px_rgba(0,0,0,0.9)] backdrop-blur-sm transition-[border-color,box-shadow] duration-500 hover:border-white/20 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_60px_-28px_rgba(59,130,246,0.3),0_24px_70px_-36px_rgba(0,0,0,0.9)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 to-transparent mix-blend-overlay" />
          <img src={feature.imgUrlLight} alt={feature.title} className="block h-auto w-full select-none object-cover dark:hidden" loading="lazy" draggable={false} />
          <img src={feature.imgUrlDark} alt={feature.title} className="hidden h-auto w-full select-none object-cover dark:block" loading="lazy" draggable={false} />
        </div>
      </Reveal>
    </div>
  )
}

export default function ScrollFeaturesSection() {
  return (
    <div className="overflow-hidden bg-[radial-gradient(62%_50%_at_46%_46%,rgba(37,99,235,0.11),transparent_72%),radial-gradient(48%_42%_at_62%_56%,rgba(59,130,246,0.05),transparent_72%)] py-16 sm:py-24">
      <div className="container mx-auto max-w-7xl px-4">
        <SectionHeading
          eyebrow="产品体验"
          title="为日常运维打磨的细节"
          subtitle="监控、同步、日志与文件管理，覆盖脚本运维的高频场景。"
          className="mb-16 md:mb-24"
        />
        {scrollFeatures.map((feature, index) => (
          <ScrollFeature key={index} feature={feature} index={index} />
        ))}
      </div>
    </div>
  )
}

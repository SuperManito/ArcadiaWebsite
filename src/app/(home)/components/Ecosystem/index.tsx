import { Icon } from '../Icon'
import Reveal from '../Reveal'
import SectionHeading from '../SectionHeading'
import { languageIcons } from './data'

export default function EcosystemSection() {
  return (
    <div className="relative overflow-hidden bg-[radial-gradient(54%_50%_at_40%_50%,rgba(37,99,235,0.07),transparent_72%)] py-12 md:py-24">
      <div className="container relative z-10 mx-auto max-w-7xl px-4">
        <div className="flex flex-col items-center gap-0 md:gap-16 lg:flex-row">
          <div className="w-full shrink-0 lg:w-5/12">
            <SectionHeading
              eyebrow="语言生态"
              title="广泛的文件格式生态"
              subtitle="全面支持主流编程语言与文件类型，内置语法高亮与流行文件图标。无需维护繁杂的本地环境配置，开箱即用，专注于代码本身。"
              className="lg:items-start lg:text-left"
            />
          </div>

          <Reveal delay={0.1} y={24} blur={false} className="relative mt-10 flex w-full justify-center lg:mt-0 lg:w-7/12 lg:justify-end">
            <div className="relative flex w-full max-w-162.5 items-center justify-center py-6 sm:p-6">
              <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
                <div className="absolute h-12.5 w-50 rounded-full bg-blue-600/30 blur-[60px] sm:blur-[100px] md:h-50 md:w-87.5" />
                <div className="absolute h-6.25 w-37.5 translate-x-10 translate-y-10 rounded-full bg-blue-600/15 blur-[60px] sm:blur-[100px] md:h-37.5 md:w-75" />
              </div>
              <div
                className="relative z-10 flex w-full flex-wrap justify-center gap-6 sm:gap-5"
                style={{
                  WebkitMaskImage: 'radial-gradient(ellipse 70% 50% at center, black 40%, rgba(0,0,0,0.2) 80%, transparent 100%)',
                  maskImage: 'radial-gradient(ellipse 70% 50% at center, black 40%, rgba(0,0,0,0.2) 80%, transparent 100%)',
                }}
              >
                {languageIcons.map((item, idx) => (
                  <div
                    key={idx}
                    className="group flex h-8 w-8 flex-col items-center justify-center rounded-2xl bg-transparent backdrop-blur-md transition-all duration-300 sm:h-14 sm:w-14 md:h-16 md:w-16"
                  >
                    <div className="transform text-xl text-neutral-200 transition-transform duration-300 group-hover:scale-110 sm:text-2xl md:text-3xl">
                      <Icon icon={item.icon} color={item.color} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  )
}

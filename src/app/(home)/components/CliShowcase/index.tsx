'use client'
import { useEffect, useState } from 'react'
import BlurFade from '../BlurFade'
import Reveal from '../Reveal'
import CapabilityCards from './CapabilityCards'
import { fileExtensions } from './data'
import LanguageLogos from './LanguageLogos'
import TextCascade from './TextCascade'

export default function CliShowcase() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const delay = 2000
    const startInterval = () => {
      const interval = setInterval(() => {
        setIndex(prevIndex => (prevIndex + 1) % fileExtensions.length)
      }, 2000)
      return () => clearInterval(interval)
    }
    const timeout = setTimeout(startInterval, delay)
    return () => clearTimeout(timeout)
  }, [])

  const fileType = fileExtensions[index]

  return (
    <div className="relative overflow-hidden py-12 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(56%_50%_at_50%_48%,rgba(37,99,235,0.11),transparent_72%),radial-gradient(46%_42%_at_60%_54%,rgba(59,130,246,0.05),transparent_72%)]"
      />
      <section className="relative container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col items-center justify-center min-h-64 lg:h-full rounded-2xl">
          <div className="mt-8 text-center text-neutral-400 md:mb-16 md:mt-16">
            <BlurFade delay={0.25} inView>
              <div className="inline-flex items-center gap-2 text-[clamp(32px,3.3vw,44px)] font-medium leading-[1.07] tracking-[-0.042em]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="1em"
                  height="1em"
                  viewBox="0 0 24 24"
                  className="text-blue-400"
                >
                  <path fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />
                </svg>
                <span className="text-neutral-50">强大的 CLI，无与伦比</span>
              </div>
            </BlurFade>
            <BlurFade delay={0.25 * 3} inView className="mt-4.25">
              <span className="block text-base leading-[1.58] tracking-[-0.01em] text-neutral-400">一键运行代码文件，支持多种主流编程语言</span>
            </BlurFade>
          </div>
          <Reveal blur={false}>
            <div className="flex my-4 lg:my-6 whitespace-nowrap text-xl lg:text-3xl xl:text-5xl font-bold font-mono">
              <span className="shrink-0 text-black dark:text-white">arcadia run&nbsp;</span>
              {/* 槽位按最长的三字符后缀预留，负 margin 收回多出的那一格，让默认的 script.xx 整行居中 */}
              <TextCascade className="mr-[-1ch] shrink-0 text-blue-400" text={`script.${fileType}`.padEnd(10, ' ')} />
            </div>
          </Reveal>
          <Reveal delay={0.15} blur={false}>
            <LanguageLogos />
          </Reveal>
          <CapabilityCards />
        </div>
      </section>
    </div>
  )
}

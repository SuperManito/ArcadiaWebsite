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
              <div className="inline-flex items-center gap-2 text-[1.4rem] font-bold tracking-tighter md:text-[2.5rem]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="1em"
                  height="1em"
                  viewBox="0 0 24 24"
                  className="text-blue-400"
                >
                  <path fill="currentColor" d="M6.5 21q-1.45 0-2.475-1.025T3 17.5t1.025-2.475T6.5 14H8v-4H6.5q-1.45 0-2.475-1.025T3 6.5t1.025-2.475T6.5 3t2.475 1.025T10 6.5V8h4V6.5q0-1.45 1.025-2.475T17.5 3t2.475 1.025T21 6.5t-1.025 2.475T17.5 10H16v4h1.5q1.45 0 2.475 1.025T21 17.5t-1.025 2.475T17.5 21t-2.475-1.025T14 17.5V16h-4v1.5q0 1.45-1.025 2.475T6.5 21m0-2q.625 0 1.063-.437T8 17.5V16H6.5q-.625 0-1.062.438T5 17.5t.438 1.063T6.5 19m11 0q.625 0 1.063-.437T19 17.5t-.437-1.062T17.5 16H16v1.5q0 .625.438 1.063T17.5 19M10 14h4v-4h-4zM6.5 8H8V6.5q0-.625-.437-1.062T6.5 5t-1.062.438T5 6.5t.438 1.063T6.5 8M16 8h1.5q.625 0 1.063-.437T19 6.5t-.437-1.062T17.5 5t-1.062.438T16 6.5z" />
                </svg>
                <span className="bg-linear-to-b from-white to-neutral-400 bg-clip-text text-transparent">强大的 CLI，无与伦比</span>
              </div>
            </BlurFade>
            <BlurFade delay={0.25 * 3} inView className="mt-2 md:mt-4">
              <span className="block text-[.9rem] tracking-tighter text-neutral-400 md:text-[1.1rem]">一键运行代码文件，支持多种主流编程语言</span>
            </BlurFade>
          </div>
          <Reveal blur={false}>
            <div className="flex my-4 lg:my-6 whitespace-nowrap text-xl lg:text-3xl xl:text-5xl font-bold font-mono">
              <span className="shrink-0 text-black dark:text-white">arcadia run&nbsp;</span>
              {/* 槽位按最长的三字符后缀预留，负 margin 收回多出的那一格，让默认的 script.xx 整行居中 */}
              <TextCascade className="-mr-[1ch] shrink-0 text-blue-400" text={`script.${fileType}`.padEnd(10, ' ')} />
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

import type { ReactNode } from 'react'
import cn from '../../lib/utils'
import Reveal from '../Reveal'

interface SectionHeadingProps {
  eyebrow?: string
  title: ReactNode
  subtitle?: ReactNode
  align?: 'center' | 'left'
  className?: string
  titleClassName?: string
}

export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  className,
  titleClassName,
}: SectionHeadingProps) {
  const centered = align === 'center'

  return (
    <div className={cn('flex flex-col', centered ? 'items-center text-center' : 'items-start text-left', className)}>
      {eyebrow
        ? (
            <Reveal y={12} blur={false}>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium tracking-wide text-neutral-300 backdrop-blur-md">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-blue-400 shadow-[0_0_10px_2px_rgba(96,165,250,0.55)]" />
                {eyebrow}
              </span>
            </Reveal>
          )
        : null}
      <Reveal delay={0.08} className={cn(eyebrow && 'mt-5')}>
        <h2 className={cn(
          'bg-gradient-to-b from-white to-neutral-400 bg-clip-text text-3xl font-bold leading-[1.15] tracking-tight text-transparent md:text-4xl',
          titleClassName,
        )}
        >
          {title}
        </h2>
      </Reveal>
      {subtitle
        ? (
            <Reveal delay={0.16} className="mt-4">
              <p className={cn('max-w-2xl text-sm leading-relaxed text-neutral-400 sm:text-base', centered && 'mx-auto')}>
                {subtitle}
              </p>
            </Reveal>
          )
        : null}
    </div>
  )
}

import type { ReactNode } from 'react'
import cn from '../../lib/utils'
import Reveal from '../Reveal'

interface SectionHeadingProps {
  title: ReactNode
  subtitle?: ReactNode
  align?: 'center' | 'left'
  className?: string
  titleClassName?: string
}

export default function SectionHeading({
  title,
  subtitle,
  align = 'center',
  className,
  titleClassName,
}: SectionHeadingProps) {
  const centered = align === 'center'

  return (
    <div className={cn('flex flex-col', centered ? 'items-center text-center' : 'items-start text-left', className)}>
      <Reveal delay={0.08}>
        <h2 className={cn(
          'text-[clamp(32px,3.3vw,44px)] font-medium leading-[1.07] tracking-[-0.042em] text-balance text-neutral-50',
          titleClassName,
        )}
        >
          {title}
        </h2>
      </Reveal>
      {subtitle
        ? (
            <Reveal delay={0.16} className="mt-4.25">
              <p className={cn('max-w-[49ch] text-base leading-[1.58] tracking-[-0.01em] text-pretty text-neutral-400', centered && 'mx-auto')}>
                {subtitle}
              </p>
            </Reveal>
          )
        : null}
    </div>
  )
}

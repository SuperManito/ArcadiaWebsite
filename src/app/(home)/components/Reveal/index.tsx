'use client'
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

export const REVEAL_EASE = [0.16, 1, 0.3, 1] as const

interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
  x?: number
  blur?: boolean
  once?: boolean
}

export default function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
  x,
  blur = true,
  once = true,
}: RevealProps) {
  const reduce = useReducedMotion()

  if (reduce)
    return <div className={className}>{children}</div>

  const offset = x !== undefined
    ? { x }
    : { y }

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        ...offset,
        filter: blur ? 'blur(6px)' : 'blur(0px)',
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        filter: 'blur(0px)',
      }}
      viewport={{ once, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: REVEAL_EASE }}
    >
      {children}
    </motion.div>
  )
}

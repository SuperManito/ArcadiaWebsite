'use client'
import type { Variants } from 'motion/react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import cn from '../../lib/utils'

const EASE_OUT = [0.16, 1, 0.3, 1] as const
const SPRING_SWAP = {
  type: 'spring',
  stiffness: 460,
  damping: 30,
  mass: 0.55,
} as const
const ROLL_BLUR = 'blur(3px)'
// 离场按进场一半的节奏走，旧文本的尾巴会短暂停留
const CASCADE_STAGGER = 0.025

const CASCADE_LETTER_VARIANTS: Variants = {
  initial: { opacity: 0, y: '105%', filter: ROLL_BLUR },
  animate: (delay = 0) => ({
    opacity: 1,
    y: '0%',
    filter: 'blur(0px)',
    transition: { ...SPRING_SWAP, delay },
  }),
  exit: (delay = 0) => ({
    opacity: 0,
    y: '-105%',
    filter: ROLL_BLUR,
    transition: { duration: 0.16, ease: EASE_OUT, delay: delay * 0.5 },
  }),
}

const REDUCED_LETTER_VARIANTS: Variants = {
  initial: {},
  animate: {},
  exit: {},
}

interface TextCascadeProps {
  /** 当前文本，改值时字母从左到右滚动替换 */
  text: string
  className?: string
}

/**
 * 逐字母滚动的文字槽位：一层隐形文本撑住布局，滚动的字母绝对定位叠在上面，
 * 所以动画期间同行前后的文字都不会被挤动。
 */
export default function TextCascade({ text, className }: TextCascadeProps) {
  const reduce = useReducedMotion()

  return (
    <span
      className={cn(
        'relative -my-[0.08em] inline-block max-w-full whitespace-nowrap py-[0.08em] align-bottom',
        className,
      )}
      style={{ clipPath: 'inset(0 -999px)', WebkitClipPath: 'inset(0 -999px)' }}
    >
      <span aria-hidden className="invisible inline-block whitespace-nowrap">
        {text.split('').map((char, index) => (
          <span key={index} className="inline-block whitespace-pre">
            {char}
          </span>
        ))}
      </span>
      {/* 字母只是装饰片段，读屏拿到的是整段文本 */}
      <span className="sr-only">{text}</span>
      <AnimatePresence initial={false}>
        <motion.span
          key={text}
          aria-hidden
          initial={reduce ? false : 'initial'}
          animate="animate"
          exit={reduce ? undefined : 'exit'}
          className="absolute left-0 top-[0.08em] inline-block whitespace-pre"
        >
          {text.split('').map((char, index) => (
            <motion.span
              key={index}
              custom={index * CASCADE_STAGGER}
              variants={reduce ? REDUCED_LETTER_VARIANTS : CASCADE_LETTER_VARIANTS}
              // 字母各自持有三段状态：换走又立刻换回时，被中断的退场才能回到自己的目标值
              initial={reduce ? false : 'initial'}
              animate="animate"
              exit={reduce ? undefined : 'exit'}
              className="inline-block whitespace-pre will-change-[opacity,filter,transform]"
            >
              {char}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

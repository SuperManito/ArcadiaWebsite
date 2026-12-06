'use client'
import type { PointerEvent } from 'react'
import { ImageZoom } from 'fumadocs-ui/components/image-zoom'
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useRef } from 'react'

export default function ProductShot() {
  const reduceMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 120, damping: 18, mass: 0.6 })
  const sy = useSpring(py, { stiffness: 120, damping: 18, mass: 0.6 })
  const rotateY = useTransform(sx, [0, 1], [-3, 3])
  const rotateX = useTransform(sy, [0, 1], [3, -3])

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse' || !ref.current)
      return
    const rect = ref.current.getBoundingClientRect()
    px.set((e.clientX - rect.left) / rect.width)
    py.set((e.clientY - rect.top) / rect.height)
  }
  const handleLeave = () => {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <div className="relative w-full pb-24 md:pb-0">
      <motion.div
        initial={reduceMotion
          ? { opacity: 0 }
          : { opacity: 0, y: 24, scale: 0.985 }}
        animate={reduceMotion
          ? { opacity: 1 }
          : { opacity: 1, y: 0, scale: 1 }}
        transition={{
          duration: 0.7,
          delay: 0.12,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        <motion.div
          ref={ref}
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
          style={reduceMotion
            ? undefined
            : { rotateX, rotateY, transformPerspective: 1200 }}
          className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#111111] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_40px_80px_-40px_rgba(0,0,0,0.9)] transition-[border-color,box-shadow] duration-500 ease-out hover:border-white/20 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_0_72px_-24px_rgba(59,130,246,0.32),0_40px_80px_-40px_rgba(0,0,0,0.9)]"
        >
          <ImageZoom
            src="/images/preview.png"
            rmiz={{ zoomMargin: 24 } as any}
            height={1080}
            width={1920}
            zoomInProps={{
              alt: 'Arcadia 沉浸式代码编辑器界面',
              className: 'rounded-lg border border-white/10 shadow-[0_30px_100px_-30px_rgba(0,0,0,0.9)]',
            }}
          >
            <img
              src="/images/preview.png"
              alt="Arcadia 沉浸式代码编辑器界面"
              width={1920}
              height={1080}
              loading="eager"
              fetchPriority="high"
              draggable={false}
              className="block aspect-video w-full select-none object-cover object-[left_top] [mask-image:linear-gradient(to_bottom,black_58%,rgba(0,0,0,0.5)_82%,transparent_98%)] [-webkit-mask-image:linear-gradient(to_bottom,black_58%,rgba(0,0,0,0.5)_82%,transparent_98%)]"
            />
          </ImageZoom>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.08),transparent_38%)] opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100"
          />
        </motion.div>
      </motion.div>
    </div>
  )
}

'use client'
import clsx from 'clsx'
import { useLayoutEffect, useRef, useState } from 'react'
import Lightbox, { useLightboxState } from 'yet-another-react-lightbox'
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import { useWindowSize } from '../../hooks/useWindowSize'
import BlurFade from '../BlurFade'
import Reveal from '../Reveal'
import styles from './index.module.css'
import { Safari } from './Safari'
import ThreeDMarquee from './TreeDMarquee'
import 'yet-another-react-lightbox/styles.css'
import 'yet-another-react-lightbox/plugins/thumbnails.css'

// 着陆页已固定为深色主题，预览图统一使用深色版本。
const DARK_IMAGE_PATHS = [
  '/images/preview/code-edit-dark.png',
  '/images/preview/cron-dashboard-dark.png',
  '/images/preview/cron-config-dark.png',
  '/images/preview/daemon-dark.png',
  '/images/preview/log-dark.png',
  '/images/preview/config-env-dark.png',
  '/images/preview/config-dep-dark.png',
  '/images/preview/file-dark.png',
  '/images/preview/terminal-dark.png',
  '/images/preview/login-dark.png',
]

// eslint-disable-next-line antfu/reasonable-newline
const marqueeIndices = [9, 1, 2, 4, 5, 7, 0, 6, 5, 4, 2, 1, 9, 3, 0, 4, 1, 5, 0, 7, 0, 8, 6, 2, 8, 1, 9, 1, 9, 2, 4, 5, 0, 7]

const darkMarqueeImgs = marqueeIndices.map(i => DARK_IMAGE_PATHS[i])

const previewTitle = '兼具美感与现代化的管理面板'

function ThreeDMarqueeComponents({ onClick }: { onClick?: () => void }) {
  return (
    <div
      className="mx-auto my-10 max-w-7xl cursor-pointer rounded-3xl border border-white/10 bg-white/[0.02] p-2 ring-1 ring-white/5 backdrop-blur-sm transition-[border-color,box-shadow] duration-500 hover:border-white/20 hover:shadow-[0_0_80px_-30px_rgba(59,130,246,0.3)]"
      onClick={onClick}
    >
      <ThreeDMarquee images={darkMarqueeImgs} />
    </div>
  )
}

function PreviewContentDefault({ onPreview }: { onPreview: () => void }) {
  return (
    <div className="w-full">
      <span className="block w-full text-center text-2xl font-bold tracking-tighter md:text-3xl">
        <BlurFade delay={0.25} inView>
          <span className="bg-linear-to-b from-white to-neutral-400 bg-clip-text text-transparent">
            {previewTitle}
          </span>
        </BlurFade>
      </span>
      <div className="pt-4 lg:pt-0 w-full m-auto">
        <ThreeDMarqueeComponents onClick={onPreview} />
      </div>
    </div>
  )
}

function PreviewContentMobile({ onPreview }: { onPreview: () => void }) {
  return (
    <div className="w-full my-8">
      <div className="pt-4 lg:pt-0">
        <div className="relative">
          <Safari className="size-full">
            <img
              src={DARK_IMAGE_PATHS[0]}
              alt="Arcadia 管理面板预览"
              className="size-full cursor-zoom-in object-cover object-top"
              onClick={onPreview}
            />
          </Safari>
        </div>
      </div>
      <span className="block w-full pt-4 text-center text-base text-neutral-400">
        {previewTitle}
      </span>
    </div>
  )
}

function NavigationFade({ gestureRef }: { gestureRef: { current: number } }) {
  const { currentIndex } = useLightboxState()
  const fadeRef = useRef<Animation | undefined>(undefined)
  useLayoutEffect(() => {
    // 手势刚触发的切换保留原生滑动，淡入会与滑动动画叠加出闪烁
    if (Date.now() - gestureRef.current < 150)
      return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    const slide = document.querySelector('.yarl__slide_current')
    if (!slide)
      return
    fadeRef.current?.cancel()
    fadeRef.current = slide.animate([
      { opacity: 0 },
      { opacity: 1 },
    ], { duration: 180, easing: 'ease-out' })
  }, [currentIndex, gestureRef])
  return null
}

export default function Preview() {
  const { isMobile } = useWindowSize()
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  // 最近一次拖拽/横向滚轮手势的时间戳，供 NavigationFade 区分手势切换与按钮切换
  const gestureRef = useRef(0)
  const pointerRef = useRef({ x: 0, y: 0, down: false })
  const openFromStart = () => {
    setIndex(0)
    setOpen(true)
  }

  return (
    <div
      className="overflow-hidden bg-[radial-gradient(60%_50%_at_50%_48%,rgba(59,130,246,0.10),transparent_72%)] py-12 sm:py-16"
      onPointerDownCapture={(e) => {
        pointerRef.current = { x: e.clientX, y: e.clientY, down: true }
      }}
      onPointerMoveCapture={(e) => {
        const p = pointerRef.current
        if (p.down && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8)
          gestureRef.current = Date.now()
      }}
      onPointerUpCapture={() => {
        pointerRef.current.down = false
      }}
      onWheelCapture={(e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY))
          gestureRef.current = Date.now()
      }}
    >
      <div className="container mx-auto px-2 sm:px-4 max-w-350">
        <Reveal y={28} blur={false} className="flex w-full justify-center">
          <section className={clsx('w-full', styles.features)}>
            {!isMobile
              ? <PreviewContentDefault onPreview={() => setOpen(true)} />
              : <PreviewContentMobile onPreview={openFromStart} />}
          </section>
        </Reveal>
      </div>
      <Lightbox
        open={open}
        index={index}
        close={() => setOpen(false)}
        on={{
          view: ({ index: current }) => setIndex(current),
        }}
        slides={DARK_IMAGE_PATHS.map(src => ({ src }))}
        plugins={[Zoom, Thumbnails]}
        carousel={{ finite: true }}
        animation={{ swipe: 250, navigation: 0 }}
        render={{
          controls: () => <NavigationFade gestureRef={gestureRef} />,
        }}
      />
    </div>
  )
}

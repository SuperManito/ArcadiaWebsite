'use client'
import { ImageZoom } from 'fumadocs-ui/components/image-zoom'
import { useInView, useReducedMotion } from 'motion/react'
import { Fragment, useRef, useState } from 'react'
import cn from '../../lib/utils'
import { Icon } from '../Icon'
import Reveal from '../Reveal'
import SectionHeading from '../SectionHeading'
import { scrollFeatures } from './data'

const shotBase = 'absolute inset-0 h-full w-full select-none object-contain transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none'
const shotActive = 'opacity-100 scale-100'
const shotIdle = 'opacity-0 scale-[0.987]'

export default function ScrollFeaturesSection() {
  const galleryRef = useRef<HTMLDivElement>(null)
  const inView = useInView(galleryRef, { amount: 0.3 })
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [inspecting, setInspecting] = useState(false)
  const running = inView && !hovered && !focused && !inspecting && !reduce
  const current = scrollFeatures[active]

  return (
    <div className="overflow-hidden bg-[radial-gradient(62%_50%_at_46%_46%,rgba(37,99,235,0.11),transparent_72%),radial-gradient(48%_42%_at_62%_56%,rgba(59,130,246,0.05),transparent_72%)] py-16 sm:py-24">
      <div className="container mx-auto max-w-7xl px-4">
        <SectionHeading
          title="既好用，也耐看"
          className="mb-10 md:mb-16"
        />

        <Reveal y={26} blur={false}>
          <div ref={galleryRef} className="grid gap-3 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
            <div
              className="grid auto-rows-fr gap-1 rounded-3xl bg-white/4 p-1.5 ring-1 ring-white/10 backdrop-blur-sm"
              onPointerLeave={() => setHovered(false)}
              onBlur={() => setFocused(false)}
            >
              {scrollFeatures.map((feature, index) => {
                const isActive = index === active
                return (
                  <button
                    key={feature.badge}
                    type="button"
                    onClick={() => setActive(index)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse')
                        setHovered(true)
                    }}
                    onFocus={() => setFocused(true)}
                    className={cn(
                      'relative isolate flex items-center gap-3 overflow-hidden rounded-[18px] px-4 py-3 text-left transition-colors duration-300 focus-visible:outline-1 focus-visible:outline-offset-1 focus-visible:outline-neutral-300 lg:px-5 lg:py-3.5',
                      isActive ? 'bg-white/4' : 'hover:bg-white/4',
                    )}
                  >
                    {/* 进度条兼任计时器：动画跑到头才推进，停表时留在原位不重置 */}
                    {isActive && !reduce && (
                      <span
                        aria-hidden="true"
                        onAnimationEnd={() => setActive((index + 1) % scrollFeatures.length)}
                        style={{
                          animationPlayState: running ? 'running' : 'paused',
                        }}
                        className="absolute inset-0 -z-10 origin-left animate-feature-countdown bg-white/5.5"
                      />
                    )}
                    <span className={cn('shrink-0 transition-colors duration-300', isActive ? 'text-neutral-50' : 'text-neutral-400')}>
                      <Icon icon={feature.icon} size={20} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium tracking-tight text-neutral-50">{feature.title}</span>
                      <span className="mt-1.25 hidden text-sm leading-normal tracking-[-0.008em] text-pretty text-neutral-400 xl:block">{feature.description}</span>
                      <span className="mt-1.25 block text-sm leading-normal text-neutral-400 xl:hidden">{feature.badge}</span>
                    </span>
                  </button>
                )
              })}
            </div>

            <div
              className="order-first rounded-3xl bg-white/4 p-1.5 ring-1 ring-white/10 backdrop-blur-sm [&>span]:w-full lg:order-0"
              onKeyDown={() => setInspecting(true)}
              onPointerDown={() => setInspecting(true)}
              onFocus={() => setInspecting(false)}
            >
              {/* 开大图时停表：遮罩背后的画面若继续轮播，放大中的截图会被换掉；关闭后焦点回到触发器自动恢复 */}
              {/* 着陆页 layout 固定 dark 且关了主题开关，屏幕上始终是深色截图，灯箱登记的必须是同一张 */}
              <ImageZoom
                src={current.imgUrlDark}
                alt={`${current.title} 界面截图`}
                caption={current.title}
                width={1188}
                height={688}
              >
                <div className="relative aspect-1188/688 overflow-hidden rounded-[18px] bg-white dark:bg-neutral-900/60">
                  {scrollFeatures.map((feature, index) => {
                    const shot = cn(shotBase, index === active
                      ? shotActive
                      : shotIdle)
                    const alt = index === active
                      ? feature.title
                      : ''
                    return (
                      <Fragment key={feature.badge}>
                        <img src={feature.imgUrlLight} alt={alt} loading="lazy" decoding="async" draggable={false} className={cn(shot, 'block dark:hidden')} />
                        <img
                          src={feature.imgUrlDark}
                          alt={alt}
                          loading={index === 0
                            ? 'eager'
                            : 'lazy'}
                          decoding="async"
                          draggable={false}
                          className={cn(shot, 'hidden dark:block')}
                        />
                      </Fragment>
                    )
                  })}
                </div>
              </ImageZoom>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  )
}

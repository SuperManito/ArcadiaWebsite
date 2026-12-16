'use client'

import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

export interface SegmentedItem {
  value: string
  label: ReactNode
  icon?: ReactNode
}

interface SegmentedProps {
  'items': (string | SegmentedItem)[]
  'value'?: string
  'defaultValue'?: string
  'onChange'?: (value: string, index: number) => void
  'trackColor'?: string
  'thumbColor'?: string
  'textColor'?: string
  'activeTextColor'?: string
  'size'?: 'sm' | 'md' | 'lg'
  'radius'?: number
  'inset'?: number
  'font'?: number
  'iconSize'?: number
  'equalSlots'?: boolean
  'draggable'?: boolean
  'disabled'?: boolean
  'className'?: string
  'thumbClassName'?: string
  'aria-label'?: string
}

interface Slot {
  l: number
  r: number
}

interface DragState {
  id: number
  x0: number
  slot: number
  onThumb: boolean
  live: boolean
  offset: number
  w: number
}

interface Pill {
  x: number
  w: number
  ready: boolean
}

const DEADZONE = 4
const SLOP = 10
const SIZES = {
  sm: {
    height: 28,
    font: 12,
    pad: 10,
    min: 36,
    inset: 1,
  },
  md: {
    height: 32,
    font: 13,
    pad: 10,
    min: 44,
    inset: 2,
  },
  lg: {
    height: 40,
    font: 14,
    pad: 18,
    min: 48,
    inset: 3,
  },
}

// SSR 阶段没有布局阶段，退回 useEffect 避免服务端告警
const useIsomorphicLayoutEffect = typeof window !== 'undefined'
  ? useLayoutEffect
  : useEffect

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
function nearestSlot(slots: Slot[], x: number) {
  let best = 0
  for (let i = 1; i < slots.length; i++) {
    if (Math.abs((slots[i].l + slots[i].r) / 2 - x) < Math.abs((slots[best].l + slots[best].r) / 2 - x))
      best = i
  }
  return best
}

export function Segmented({
  items,
  value,
  defaultValue,
  onChange,
  trackColor = '#27272a',
  thumbColor = '#fafafa',
  textColor = '#fafafa',
  activeTextColor = '#18181b',
  size = 'md',
  radius = 8,
  font,
  iconSize,
  inset: insetProp,
  equalSlots = true,
  draggable = true,
  disabled = false,
  className = '',
  thumbClassName = '',
  'aria-label': ariaLabel = 'Segmented control',
}: SegmentedProps) {
  const preset = SIZES[size]
  const inset = insetProp ?? preset.inset
  const list: SegmentedItem[] = items.map(item => (typeof item === 'string'
    ? { value: item, label: item }
    : item))
  const [inner, setInner] = useState(defaultValue ?? list[0]?.value)
  const current = value !== undefined
    ? value
    : inner
  const index = Math.max(
    0,
    list.findIndex(item => item.value === current),
  )

  const trackRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const slots = useRef<Slot[]>([])
  const box = useRef<DOMRect | null>(null)
  const innerW = useRef(0)
  const pos = useRef({ l: 0, w: 0 })
  const committed = useRef(index)
  const drag = useRef<DragState | null>(null)
  const [pill, setPill] = useState<Pill | null>(null)

  const movePill = (l: number, w: number) => {
    pos.current = { l, w }
    setPill({ x: l + inset, w, ready: true })
  }

  const measure = () => {
    const track = trackRef.current
    if (!track)
      return
    const rect = track.getBoundingClientRect()
    box.current = rect
    slots.current = list.map((_, i) => {
      const el = itemRefs.current[i]
      if (!el)
        return { l: 0, r: 0 }
      const r = el.getBoundingClientRect()
      return { l: r.left - rect.left - inset, r: r.right - rect.left - inset }
    })
    innerW.current = rect.width - inset * 2
    const s = slots.current[committed.current]
    if (!s)
      return
    pos.current = { l: s.l, w: s.r - s.l }
    // 首次测量不挂过渡，避免滑块从 0 位滑入
    setPill(prev => ({ x: s.l + inset, w: s.r - s.l, ready: prev !== null }))
  }

  const listKey = list.map(item => item.value).join('|')
  useIsomorphicLayoutEffect(() => {
    measure()
    const observer = new ResizeObserver(measure)
    if (trackRef.current)
      observer.observe(trackRef.current)
    if (typeof document !== 'undefined' && document.fonts)
      document.fonts.ready.then(measure)
    return () => observer.disconnect()
  }, [listKey, size, inset, equalSlots])

  useIsomorphicLayoutEffect(() => {
    if (!drag.current && committed.current !== index) {
      committed.current = index
      const s = slots.current[index]
      if (s)
        movePill(s.l, s.r - s.l)
    }
  }, [index])

  const commit = (i: number) => {
    committed.current = i
    if (i === index)
      return
    if (value === undefined)
      setInner(list[i].value)
    onChange?.(list[i].value, i)
  }

  const localX = (e: { clientX: number }) => e.clientX - (box.current ? box.current.left : 0) - inset

  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>, i: number) => {
    if (disabled || drag.current || e.button !== 0)
      return
    box.current = trackRef.current?.getBoundingClientRect() ?? null
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    catch {}
    const x = localX(e)
    const onThumb = draggable && x >= pos.current.l && x <= pos.current.l + pos.current.w
    drag.current = {
      id: e.pointerId,
      x0: x,
      slot: i,
      onThumb,
      live: false,
      offset: 0,
      w: 0,
    }
    if (onThumb && pillRef.current) {
      // 抓住正在滑动的滑块时先冻结在当前视觉位置，否则移除过渡会瞬移到目标位
      const rect = pillRef.current.getBoundingClientRect()
      const tx = new DOMMatrixReadOnly(getComputedStyle(pillRef.current).transform).m41
      pos.current = { l: tx - inset, w: rect.width }
      setPill({ x: tx, w: rect.width, ready: false })
      drag.current.offset = x - pos.current.l
      drag.current.w = pos.current.w
    }
  }

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id || !d.onThumb)
      return
    const x = localX(e)
    if (!d.live) {
      if (Math.abs(x - d.x0) < DEADZONE)
        return
      d.live = true
      if (trackRef.current)
        trackRef.current.dataset.held = ''
    }
    const l = clamp(x - d.offset, 0, innerW.current - d.w)
    movePill(l, d.w)
  }

  const release = () => {
    drag.current = null
    if (trackRef.current)
      delete trackRef.current.dataset.held
  }

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id)
      return
    release()
    const x = localX(e)
    if (!d.live) {
      if (Math.abs(x - d.x0) <= SLOP && d.slot !== committed.current) {
        commit(d.slot)
        const s = slots.current[d.slot]
        if (s)
          movePill(s.l, s.r - s.l)
      }
      return
    }
    const to = nearestSlot(slots.current, pos.current.l + pos.current.w / 2)
    commit(to)
    const s = slots.current[to]
    if (s)
      movePill(s.l, s.r - s.l)
  }

  const handlePointerCancel = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id)
      return
    release()
    if (!d.live)
      return
    const s = slots.current[committed.current]
    if (s)
      movePill(s.l, s.r - s.l)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled)
      return
    const last = list.length - 1
    let next: number | null = null
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown')
      next = Math.min(last, index + 1)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
      next = Math.max(0, index - 1)
    else if (e.key === 'Home')
      next = 0
    else if (e.key === 'End')
      next = last
    if (next === null)
      return
    e.preventDefault()
    if (next === index)
      return
    commit(next)
    const s = slots.current[next]
    if (s)
      movePill(s.l, s.r - s.l)
    itemRefs.current[next]?.focus()
  }

  const thumbRadius = Math.max(0, radius - inset)

  return (
    <div
      ref={trackRef}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      data-equal={equalSlots ? '' : undefined}
      data-draggable={draggable && !disabled
        ? ''
        : undefined}
      className={`group relative inline-grid grid-flow-col auto-cols-auto align-middle select-none touch-pan-y font-[inherit] [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none] p-(--seg-inset) rounded-(--seg-radius) [background:var(--seg-track)] data-equal:auto-cols-fr data-held:cursor-grabbing aria-disabled:pointer-events-none aria-disabled:opacity-50${className
        ? ` ${className}`
        : ''}`}
      style={{
        '--seg-track': trackColor,
        '--seg-thumb': thumbColor,
        '--seg-ink': textColor,
        '--seg-ink-active': activeTextColor,
        '--seg-radius': `${radius}px`,
        '--seg-inset': `${inset}px`,
        '--seg-thumb-radius': `${thumbRadius}px`,
        '--seg-h': `${preset.height}px`,
        '--seg-font': `${font ?? preset.font}px`,
        '--seg-icon': iconSize
          ? `${iconSize}px`
          : undefined,
        '--seg-pad': `${preset.pad}px`,
        '--seg-min': `${preset.min}px`,
        '--seg-ease': 'cubic-bezier(0.23, 1, 0.32, 1)',
      } as CSSProperties}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onLostPointerCapture={handlePointerCancel}
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        data-ready={pill?.ready
          ? ''
          : undefined}
        className={`pointer-events-none absolute left-0 z-0 top-(--seg-inset) h-[calc(var(--seg-h)-var(--seg-inset)*2)] rounded-(--seg-thumb-radius) [background:var(--seg-thumb)] data-[ready]:[transition:transform_380ms_var(--seg-ease),width_380ms_var(--seg-ease),opacity_180ms_var(--seg-ease)] group-data-held:[transition:none]! motion-reduce:[transition:none]!${thumbClassName
          ? ` ${thumbClassName}`
          : ''}`}
        style={pill
          ? { width: pill.w, transform: `translateX(${pill.x}px)`, opacity: 1 }
          : { opacity: 0 }}
      />
      {list.map((item, i) => (
        <button
          key={item.value}
          ref={(el) => {
            itemRefs.current[i] = el
          }}
          type="button"
          role="radio"
          aria-checked={i === index}
          tabIndex={i === index
            ? 0
            : -1}
          disabled={disabled}
          className="relative z-10 inline-flex h-[calc(var(--seg-h)-var(--seg-inset)*2)] min-w-(--seg-min) items-center justify-center gap-1.5 m-0 border-0 bg-transparent px-(--seg-pad) py-0 rounded-(--seg-thumb-radius) [font:inherit] text-(length:--seg-font) font-medium leading-none whitespace-nowrap outline-none [transition:color_200ms_var(--seg-ease),opacity_200ms_var(--seg-ease)] cursor-pointer text-(--seg-ink) opacity-70 aria-checked:text-(--seg-ink-active) aria-checked:opacity-100 aria-checked:cursor-default group-data-draggable:aria-checked:cursor-grab group-data-held:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-(--seg-thumb) [@media(hover:hover)_and_(pointer:fine)]:[&[aria-checked=false]:hover]:opacity-90"
          onPointerDown={e => handlePointerDown(e, i)}
          onKeyDown={handleKeyDown}
        >
          {item.icon && (iconSize
            ? (
                <span className="inline-flex size-(--seg-icon) shrink-0 items-center justify-center [&_svg]:size-(--seg-icon)">
                  {item.icon}
                </span>
              )
            : item.icon)}
          {item.label}
        </button>
      ))}
    </div>
  )
}

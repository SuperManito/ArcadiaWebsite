'use client'
import type { CSSProperties, RefObject } from 'react'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

// Portal 挂到 body 后脱离路由主题类（.theme-*）的继承链，需把主色变量从作用域内转发给弹出层。
export function usePortalThemeStyle(ref: RefObject<HTMLElement | null>): CSSProperties | undefined {
  const pathname = usePathname()
  const [style, setStyle] = useState<CSSProperties>()
  useEffect(() => {
    const el = ref.current
    if (!el)
      return
    const read = () => {
      const cs = getComputedStyle(el)
      setStyle({
        '--color-fd-primary': cs.getPropertyValue('--color-fd-primary').trim(),
        '--color-fd-primary-foreground': cs.getPropertyValue('--color-fd-primary-foreground').trim(),
      } as CSSProperties)
    }
    read()
    // next-themes 在父级 effect 里切换 html 的 dark 类，子级 effect 先执行会读到旧值，监听 class 变更补读。
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    return () => observer.disconnect()
  }, [pathname, ref])
  return style
}

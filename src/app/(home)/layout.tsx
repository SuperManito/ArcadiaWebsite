import type { Metadata } from 'next'
import { HomeLayout } from 'fumadocs-ui/layouts/home'
import { gitConfig, homeLinks, Logo } from '@/lib/layout.shared'

// 着陆页恒为深色，交给 meta 声明：UA 控件（滚动条、表单、回弹区）首帧就是深色，不等水合
export const metadata: Metadata = {
  other: {
    'color-scheme': 'dark',
  },
}

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <HomeLayout
      nav={{
        title: Logo,
        transparentMode: 'always',
      }}
      themeSwitch={{
        enabled: false,
      }}
      githubUrl={gitConfig.url}
      links={homeLinks()}
      className="dark theme-blue bg-neutral-950 text-fd-foreground scheme-dark [--color-fd-background:var(--color-neutral-950)]"
    >
      {children}
    </HomeLayout>
  )
}

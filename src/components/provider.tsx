'use client'
import { i18nProvider } from 'fumadocs-ui/i18n'
import { RootProvider } from 'fumadocs-ui/provider/next'
import { useTheme } from 'next-themes'
import React, { useEffect } from 'react'
import SearchDialog from '@/components/search'
import { translations } from '@/lib/i18n'

function ThemeParam() {
  const { setTheme } = useTheme()

  useEffect(() => {
    const mode = new URLSearchParams(window.location.search).get('theme-mode')
    if (mode === 'light' || mode === 'dark')
      setTheme(mode)
  }, [setTheme])

  return null
}

export function Provider({ children }: { children: React.ReactNode }) {
  return (
    <RootProvider
      i18n={i18nProvider(translations)}
      search={{ SearchDialog }}
    >
      <ThemeParam />
      {children}
    </RootProvider>
  )
}

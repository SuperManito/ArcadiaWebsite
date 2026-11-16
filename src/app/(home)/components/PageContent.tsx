'use client'
import { useEffect } from 'react'
import CliShowcase from './CliShowcase'
import EcosystemSection from './Ecosystem'
import FeatureGrid from './FeatureGrid'
import Footer from './Footer'
import HeroSection from './Hero'
import PreviewSection from './Preview'
import ScrollFeaturesSection from './ScrollFeatures'
import '../landing.css'

export default function HomePageContent() {
  useEffect(() => {
    // The landing page is permanently dark, but the root element keeps the
    // default light color-scheme. Align it so scrollbars and overscroll
    // bounce render dark instead of flashing white while scrolling.
    const root = document.documentElement
    const previousScheme = root.style.colorScheme
    const previousBackground = root.style.backgroundColor
    root.style.colorScheme = 'dark'
    root.style.backgroundColor = '#0a0a0a'
    root.setAttribute('data-landing', '')
    return () => {
      root.style.colorScheme = previousScheme
      root.style.backgroundColor = previousBackground
      root.removeAttribute('data-landing')
    }
  }, [])

  useEffect(() => {
    const nav = document.getElementById('nd-nav')
    if (!nav)
      return
    const onScroll = () => nav.toggleAttribute('data-scrolled', window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-neutral-950">
      <HeroSection />
      <ScrollFeaturesSection />
      <PreviewSection />
      <EcosystemSection />
      <CliShowcase />
      <FeatureGrid />
      <Footer />
    </div>
  )
}

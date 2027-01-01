'use client'
import { useEffect } from 'react'
import CliShowcase from './CliShowcase'
import EcosystemSection from './Ecosystem'
import FeatureGrid from './FeatureGrid'
import Footer from './Footer'
import HeroSection from './Hero'
import ScrollFeaturesSection from './ScrollFeatures'
import '../landing.css'

export default function HomePageContent() {
  useEffect(() => {
    // The canvas background ignores inner containers, so the overscroll area
    // stays white until html itself is painted dark.
    const root = document.documentElement
    const previousBackground = root.style.backgroundColor
    root.style.backgroundColor = '#0a0a0a'
    root.setAttribute('data-landing', '')
    return () => {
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
      <EcosystemSection />
      <CliShowcase />
      <FeatureGrid />
      <Footer />
    </div>
  )
}

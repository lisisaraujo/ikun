'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const [overHero, setOverHero] = useState(isHome)
  const [overFooter, setOverFooter] = useState(false)

  useEffect(() => {
    const root = document.documentElement
    const handleLogoState = (event: Event) => {
      const { inHero, inFooter } = (event as CustomEvent<{
        inHero: boolean
        inFooter: boolean
      }>).detail
      setOverHero(inHero)
      setOverFooter(inFooter)
    }

    root.addEventListener('logo-scroll-state', handleLogoState)
    return () => root.removeEventListener('logo-scroll-state', handleLogoState)
  }, [])

  function handleLogoClick(e: React.MouseEvent) {
    if (isHome) {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  if (pathname.startsWith('/projects/')) return null

  // The middle sections use the black mark in either scroll direction. The
  // hero and footer stay white because both backgrounds are black.
  const logoSrc = overHero || overFooter
    ? '/ikun-logo-white.png'
    : '/ikun-logo-black.png'

  return (
    <div className="logo-scroll-scale z-navbar fixed left-1/2 pointer-events-none">
      <Link
        href="/"
        aria-label="Home"
        onClick={handleLogoClick}
        className="block pointer-events-auto hover:opacity-70 transition-opacity duration-200"
      >
        <div
          className="h-28 md:h-32"
          style={{ width: 'auto', aspectRatio: '2421/1754' }}
        >
          <Image
            src={logoSrc}
            alt="IKUN"
            width={2421}
            height={1754}
            priority
            style={{ height: '100%', width: 'auto' }}
          />
        </div>
      </Link>
    </div>
  )
}

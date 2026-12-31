'use client'

import { useEffect } from 'react'

// The logo is intentionally reduced through the main content, then returns to
// its hero size when the footer comes into view.
const CONTENT_SCALE = 0.5
const DIRECTION_THRESHOLD = 3

export default function LogoScrollScale() {
  useEffect(() => {
    const root = document.documentElement
    const hero = document.getElementById('hero')
    const footer = document.getElementById('footer')
    let raf = 0
    let directionAnchorY = window.scrollY
    let direction: 'up' | 'down' = directionAnchorY > 0 ? 'down' : 'up'
    const heroBottom = () => hero
      ? hero.getBoundingClientRect().bottom + window.scrollY
      : window.innerHeight
    const update = () => {
      raf = 0
      const y = window.scrollY

      if (y <= 0) {
        direction = 'up'
        directionAnchorY = y
      } else {
        if (y - directionAnchorY > DIRECTION_THRESHOLD) {
          direction = 'down'
          directionAnchorY = y
        } else if (y - directionAnchorY < -DIRECTION_THRESHOLD) {
          direction = 'up'
          directionAnchorY = y
        }
      }
      const inHero = y < heroBottom()
      // Contact is part of the main content, not the footer. Wait until the
      // actual footer reaches the viewport before restoring the large mark.
      const footerRect = footer?.getBoundingClientRect()
      const inFooter = footerRect
        ? footerRect.top <= 0 && footerRect.bottom > 0
        : false
      const scale = inHero || inFooter ? 1 : CONTENT_SCALE
      root.style.setProperty('--logo-scale', scale.toFixed(3))
      root.dataset.logoDirection = direction
      root.dataset.logoRegion = inHero ? 'hero' : inFooter ? 'footer' : 'content'
      root.dispatchEvent(new CustomEvent('logo-scroll-state', {
        detail: { direction, inHero, inFooter },
      }))
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
      root.style.removeProperty('--logo-scale')
      delete root.dataset.logoDirection
      delete root.dataset.logoRegion
    }
  }, [])

  return null
}

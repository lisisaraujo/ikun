'use client'

import { useEffect } from 'react'

// Below the first hero, hide the logo while moving down. On upward movement,
// show it at half scale. Keep both transitions discrete.
const UPWARD_SCALE = 0.5
const DIRECTION_THRESHOLD = 3

export default function LogoScrollScale() {
  useEffect(() => {
    const root = document.documentElement
    const hero = document.getElementById('hero')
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
      const pastHero = y >= heroBottom()
      const scale = pastHero && direction === 'up' ? UPWARD_SCALE : 1
      const opacity = pastHero && direction === 'down' ? 0 : 1
      root.style.setProperty('--logo-scale', scale.toFixed(3))
      root.style.setProperty('--logo-opacity', opacity.toFixed(3))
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
      root.style.removeProperty('--logo-opacity')
    }
  }, [])

  return null
}

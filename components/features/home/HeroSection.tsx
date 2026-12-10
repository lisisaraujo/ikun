import type { ReactNode } from 'react'

// Full-viewport hero that scrolls away with the page like any other section.
export default function HeroSection({ children }: { children: ReactNode }) {
  return (
    <section
      id="hero"
      className="relative z-30 h-[100svh] w-full bg-[#0B0B0B]"
    >
      {children}
    </section>
  )
}

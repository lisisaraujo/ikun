'use client'

import { useEffect, useState } from 'react'
import type { PortableTextBlock } from '@portabletext/types'
import type { ReactNode } from 'react'
import AboutSpread, { SpreadHeader } from './AboutSpread'
import TeamSpread from './TeamSpread'
import type { AboutPage } from '@/types/sanity'

interface AboutContentProps {
  about: AboutPage
  companyText?: PortableTextBlock[]
}

type PanelId = 'company' | 'artist' | 'team'

type PortableTextChild = {
  _key?: string
  text?: string
}

const artistName = 'Mufutau Yusuf'

const TABS: { id: PanelId; label: string }[] = [
  { id: 'company', label: 'Ikùn' },
  { id: 'artist', label: artistName },
  { id: 'team', label: 'Team' },
]

export default function AboutContent({ about, companyText = [] }: AboutContentProps) {
  const [activePanel, setActivePanel] = useState<PanelId>('company')
  const [displayedPanel, setDisplayedPanel] = useState<PanelId>('company')
  const [isTextVisible, setIsTextVisible] = useState(true)

  useEffect(() => {
    if (activePanel === displayedPanel) return

    const fadeTimer = window.setTimeout(() => setIsTextVisible(false), 0)
    const swapTimer = window.setTimeout(() => {
      setDisplayedPanel(activePanel)
      setIsTextVisible(true)
    }, 380)

    return () => {
      window.clearTimeout(fadeTimer)
      window.clearTimeout(swapTimer)
    }
  }, [activePanel, displayedPanel])

  const fadeClassName = `transition-[opacity,translate] duration-[400ms] ease-in-out ${isTextVisible ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`
  // Center the section tabs across the full About spread.
  const tabs = (
    <div className="flex w-full flex-wrap items-baseline justify-center gap-x-6 gap-y-2" role="tablist" aria-label="About sections">
      {TABS.map((tab) => {
        const isActive = tab.id === activePanel
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => setActivePanel(tab.id)}
            style={{ fontFamily: 'var(--font-heading)', letterSpacing: 'var(--type-display-tracking)' }}
              className={`type-heading text-left transition-colors duration-400 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37C6F4]/70 ${
              isActive ? 'text-[#A06B43]' : 'text-[#F3F1EB] hover:text-[#A06B43]'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {isActive && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#A06B43]" />}
              <span>{tab.label}</span>
              {isActive && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#A06B43]" />}
            </span>
          </button>
        )
      })}
    </div>
  )

  // Company copy links each mention of the artist's name to the artist tab.
  function renderCompanyText(blocks: PortableTextBlock[]) {
    return (
      <>
        {blocks.map((block, blockIndex) => {
          if (block._type !== 'block') return null

          const children = Array.isArray(block.children) ? (block.children as PortableTextChild[]) : []
          const nodes: ReactNode[] = []

          children.forEach((child, childIndex) => {
            const text = child.text ?? ''
            if (!text) return

            const parts = text.split(artistName)
            parts.forEach((part, partIndex) => {
              if (part) nodes.push(<span key={`${child._key ?? childIndex}-${partIndex}-text`}>{part}</span>)
              if (partIndex < parts.length - 1) {
                nodes.push(
                  <button
                    key={`${child._key ?? childIndex}-${partIndex}-artist`}
                    type="button"
                    onClick={() => setActivePanel('artist')}
                    className="font-medium text-[#A06B43] underline decoration-[#A06B43]/50 underline-offset-4 transition-colors hover:text-[#37C6F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#37C6F4]/60"
                  >
                    {artistName}
                  </button>,
                )
              }
            })
          })

          return (
            <p key={block._key ?? blockIndex}>
              {nodes}
            </p>
          )
        })}
      </>
    )
  }

  return (
    <div className="home-section-inner relative isolate mx-auto w-full max-w-[78rem] px-4 pt-2 sm:px-6 md:px-8 md:pt-3 lg:px-10 xl:px-12">
      {/* Header stays mounted across tab switches so tab focus is kept. */}
      <div className="about-spread mx-auto mt-4 w-full md:mt-6">
        <SpreadHeader title={tabs} />
        {displayedPanel === 'team' ? (
          <TeamSpread
            members={about.team ?? []}
            fadeClassName={fadeClassName}
          />
        ) : (
          <AboutSpread
            content={displayedPanel === 'company' ? companyText : about.bio}
            image={about.photo}
            imageAlt={about.photoCaption ?? (displayedPanel === 'company' ? 'IKUN' : artistName)}
            renderText={displayedPanel === 'company' ? renderCompanyText : undefined}
            fadeClassName={fadeClassName}
          />
        )}
      </div>
    </div>
  )
}

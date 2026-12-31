'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { urlFor } from '@/lib/sanity/image'
import type { CSSProperties } from 'react'
import type { TeamMember } from '@/types/sanity'
import ImageCredit from '@/components/ui/ImageCredit'

// With less room than this to the right of the Team tab (phones), the names
// are centred on the screen like the tabs above them.
const MIN_ROOM = 220

// Starts the names on the same line as the word "Team", running to the right.
function placeUnderTab(row: HTMLElement) {
  const area = row.parentElement?.getBoundingClientRect()
  const label = row.closest('.about-spread')
    ?.querySelector('[data-about-tab="team"] [data-about-label]')
    ?.getBoundingClientRect()
  if (!area || !label) return
  const hasRoom = area.right - label.left >= MIN_ROOM
  row.toggleAttribute('data-centred', !hasRoom)
  row.style.marginLeft = hasRoom ? `${label.left - area.left}px` : '0px'
}

interface TeamSpreadProps {
  members: TeamMember[]
  fadeClassName?: string
}

// Team tab body: a row of names to choose from, then the chosen person's
// profile with a halftone oval portrait.
export default function TeamSpread({ members, fadeClassName = '' }: TeamSpreadProps) {
  const [selectedKey, setSelectedKey] = useState(members[0]?._key)
  const selectedIndex = Math.max(0, members.findIndex((member) => member._key === selectedKey))
  const selected = members[selectedIndex]

  // Names that do not fit wrap onto more rows; the last in each row has no dot after it.
  const namesRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const row = namesRef.current
    if (!row) return
    const layOut = () => {
      placeUnderTab(row)
      const names = [...row.children] as HTMLElement[]
      names.forEach((name, i) => {
        name.toggleAttribute('data-row-end', names[i + 1]?.offsetTop !== name.offsetTop)
      })
    }
    const observer = new ResizeObserver(layOut)
    observer.observe(row.parentElement ?? row)
    layOut()
    document.fonts.ready.then(layOut)
    return () => observer.disconnect()
  }, [members])

  if (!selected) {
    return <p className={`type-body text-center text-[#F3F1EB]/70 ${fadeClassName}`}>Team profiles coming soon.</p>
  }

  return (
    <div className={fadeClassName}>
      {members.length > 1 && (
        <div ref={namesRef} className="team-names" role="tablist" aria-label="Team members">
          {members.map((member, index) => {
            const isSelected = index === selectedIndex
            return (
              <button
                key={member._key}
                type="button"
                role="tab"
                id={`team-tab-${member._key}`}
                aria-selected={isSelected}
                aria-controls="team-profile"
                onClick={() => setSelectedKey(member._key)}
                style={{ '--name-index': Math.min(index, 12) } as CSSProperties}
                className={`team-name type-label transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A06B43]/70 ${
                  isSelected ? 'text-[#A06B43]' : 'text-[#F3F1EB] hover:text-[#A06B43]'
                }`}
              >
                {member.name}
              </button>
            )
          })}
        </div>
      )}

      <article
        key={selected._key}
        id="team-profile"
        role={members.length > 1 ? 'tabpanel' : undefined}
        aria-labelledby={members.length > 1 ? `team-tab-${selected._key}` : undefined}
        className="team-member"
      >
        {selected.photo && (
          <figure className="team-member-photo">
            <Image
              src={urlFor(selected.photo).width(560).height(700).fit('crop').auto('format').url()}
              alt={selected.name}
              fill
              className="object-cover"
              sizes="(min-width: 768px) 14rem, 9rem"
            />
            <ImageCredit image={selected.photo} className="image-credit-centered" />
            <span className="artist-spread-halftone" aria-hidden="true" />
          </figure>
        )}
        <div className="min-w-0 flex-1">
          <h4 className="type-heading text-[#F3F1EB]">{selected.name}</h4>
          {selected.role && <p className="type-meta mt-2 text-[#A06B43]">{selected.role}</p>}
          {selected.bio && <p className="artist-spread-text type-body mt-4 text-[#F3F1EB]/88">{selected.bio}</p>}
          {selected.photoCredit && <p className="type-meta mt-3 text-[#F3F1EB]/50">Photo © {selected.photoCredit}</p>}
        </div>
      </article>
    </div>
  )
}

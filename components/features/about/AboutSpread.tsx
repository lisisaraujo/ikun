'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import type { ReactNode } from 'react'
import type { PortableTextBlock } from '@portabletext/types'
import PortableText from '@/components/ui/PortableText'
import { urlFor } from '@/lib/sanity/image'
import type { SanityImage } from '@/types/sanity'
import MoonParagraph from './MoonParagraph'
import ImageCredit from '@/components/ui/ImageCredit'

interface AboutSpreadProps {
  content: PortableTextBlock[]
  image?: SanityImage
  imageAlt: string
  // Custom paragraph rendering (e.g. inline links); defaults to PortableText.
  renderText?: (blocks: PortableTextBlock[]) => ReactNode
  // Applied to everything except the heading slot, so tab switches can fade
  // the content without the tabs themselves flickering.
  fadeClassName?: string
  // Fades the photo too, when the other tab has a different one.
  figureClassName?: string
}

type Span = { _type?: string; _key?: string; text?: string; marks?: string[] }

function blockText(block: PortableTextBlock) {
  if (block._type !== 'block' || !Array.isArray(block.children)) return ''
  return (block.children as Span[]).map((child) => child.text ?? '').join('')
}

function isPlainParagraph(block: PortableTextBlock) {
  return block._type === 'block' && (!block.style || block.style === 'normal') && !block.listItem
}

// Tidies hard line breaks pasted into the CMS: drops empty paragraphs and
// joins a paragraph that stops mid-sentence onto the next one, so the
// justified columns read as continuous prose.
function normalizeBlocks(blocks: PortableTextBlock[]) {
  const result: PortableTextBlock[] = []
  for (const block of blocks) {
    if (block._type === 'block' && blockText(block).trim() === '') continue

    const previous = result[result.length - 1]
    const previousText = previous ? blockText(previous).trimEnd() : ''
    const endsMidSentence = previousText !== '' && !/[.!?:;…"'”’)\]]$/.test(previousText)

    if (previous && endsMidSentence && isPlainParagraph(previous) && isPlainParagraph(block)) {
      const previousChildren = [...(previous.children as Span[])]
      const last = previousChildren[previousChildren.length - 1]
      if (last && !/\s$/.test(last.text ?? '')) {
        previousChildren[previousChildren.length - 1] = { ...last, text: `${last.text ?? ''} ` }
      }
      result[result.length - 1] = {
        ...previous,
        children: [...previousChildren, ...(block.children as Span[])],
        markDefs: [...(previous.markDefs ?? []), ...(block.markDefs ?? [])],
      } as PortableTextBlock
      continue
    }

    result.push(block)
  }
  return result
}

// Splits the biography into two columns of as-equal-as-possible reading
// length, always on a paragraph boundary.
function splitBlocks(blocks: PortableTextBlock[]): [PortableTextBlock[], PortableTextBlock[]] {
  if (blocks.length < 2) return [blocks, []]
  const lengths = blocks.map((block) => blockText(block).length)
  const total = lengths.reduce((sum, length) => sum + length, 0)
  let running = 0
  let splitAt = 1
  let bestDiff = Infinity
  for (let i = 1; i < blocks.length; i++) {
    running += lengths[i - 1]
    const diff = Math.abs(total - running * 2)
    if (diff < bestDiff) {
      bestDiff = diff
      splitAt = i
    }
  }
  return [blocks.slice(0, splitAt), blocks.slice(splitAt)]
}

// Phones show the first paragraph, then the start of the second fading out
// above "Read more". Everything after that is hidden until it is opened.
const TEASER_INDEX = 1

// Two-column editorial spread used by the About tabs, after a printed
// programme: justified columns with the portrait set into the gutter between them, each column's text
// wrapping around the portrait's curved edge.
export default function AboutSpread({ content, image, imageAlt, renderText, fadeClassName = '', figureClassName = '' }: AboutSpreadProps) {
  const [left, right] = splitBlocks(normalizeBlocks(content))
  const [expanded, setExpanded] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Switching tabs starts the new text closed.
  const [shownContent, setShownContent] = useState(content)
  if (content !== shownContent) {
    setShownContent(content)
    setExpanded(false)
  }

  const text = (blocks: PortableTextBlock[]) => renderText
    ? <div className={`artist-spread-text type-body text-[#F3F1EB]/88 ${fadeClassName}`}>{renderText(blocks)}</div>
    : <PortableText value={blocks} className={`prose-on-dark artist-spread-text type-body !max-w-none text-[#F3F1EB]/88 ${fadeClassName}`} />

  const figure = image && (
    <figure key={image.asset._ref} className={`artist-spread-figure ${figureClassName}`}>
      <Image
        src={urlFor(image).width(760).height(760).fit('crop').auto('format').url()}
        alt={imageAlt}
        fill
        className="object-cover"
        sizes="(min-width: 768px) 19rem, 50vw"
      />
      <ImageCredit image={image} className="image-credit-centered" />
      <span className="artist-spread-halftone" aria-hidden="true" />
    </figure>
  )

  // Only affects phones; wider screens always show everything.
  const openClassName = expanded ? 'is-expanded' : ''
  const hasMore = left.length + right.length > TEASER_INDEX

  // Consecutive paragraphs, split into intro, teaser and the hidden rest.
  // `start` is the position of the first one within the whole text.
  const parts = (blocks: PortableTextBlock[], start: number) => {
    const teaserAt = Math.max(0, TEASER_INDEX - start)
    const intro = blocks.slice(0, teaserAt)
    const teaser = start <= TEASER_INDEX ? blocks.slice(teaserAt, teaserAt + 1) : []
    const rest = blocks.slice(intro.length + teaser.length)
    return (
      <>
        {intro.length > 0 && (
          <div className="spread-part">
            {image && isPlainParagraph(intro[0])
              ? <MoonParagraph key={blockText(intro[0])} block={intro[0]} renderText={text} />
              : text(intro)}
          </div>
        )}
        {teaser.length > 0 && <div className={`spread-part spread-teaser type-body ${openClassName}`}>{text(teaser)}</div>}
        {rest.length > 0 && <div className={`spread-part spread-extra ${openClassName}`}>{text(rest)}</div>}
      </>
    )
  }

  function toggleExpanded() {
    setExpanded(!expanded)
    // Closing shortens the page above the button; keep the button in view.
    if (expanded) {
      requestAnimationFrame(() => toggleRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' }))
    }
  }

  return (
    <div className="artist-spread">
      {figure}

      <div className="artist-spread-column artist-spread-column-left">
        {image && <span className="artist-spread-wrap artist-spread-wrap-left" aria-hidden="true" />}
        {parts(left, 0)}
      </div>

      <div className={`artist-spread-column artist-spread-column-right ${left.length > TEASER_INDEX ? `spread-extra ${openClassName}` : ''}`}>
        {image && <span className="artist-spread-wrap artist-spread-wrap-right" aria-hidden="true" />}
        {left.length > TEASER_INDEX
          ? <div className="spread-part">{text(right)}</div>
          : parts(right, left.length)}
      </div>

      {hasMore && (
        <button
          ref={toggleRef}
          type="button"
          aria-expanded={expanded}
          onClick={toggleExpanded}
          className={`light-ray is-lit read-more ${expanded ? '' : 'is-closed'} type-label justify-self-center px-4 py-2 text-[#A06B43] transition-colors duration-300 hover:text-[#F3F1EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A06B43]/60 md:hidden ${fadeClassName}`}
        >
          {expanded ? 'Read less' : 'Read more'}
        </button>
      )}
    </div>
  )
}

// Shared About header: tabs in the left column's heading position, the
// panel's subtitle right-aligned over the right column.
export function SpreadHeader({ title }: { title: ReactNode }) {
  return (
    <div className="about-spread-header">
      <div>{title}</div>
    </div>
  )
}

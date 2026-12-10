import Image from 'next/image'
import type { ReactNode } from 'react'
import type { PortableTextBlock } from '@portabletext/types'
import PortableText from '@/components/ui/PortableText'
import { urlFor } from '@/lib/sanity/image'
import type { SanityImage } from '@/types/sanity'

interface AboutSpreadProps {
  content: PortableTextBlock[]
  image?: SanityImage
  imageAlt: string
  // Custom paragraph rendering (e.g. inline links); defaults to PortableText.
  renderText?: (blocks: PortableTextBlock[]) => ReactNode
  // Applied to everything except the heading slot, so tab switches can fade
  // the content without the tabs themselves flickering.
  fadeClassName?: string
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

// Two-column editorial spread used by the About tabs, after a printed
// programme: justified columns with the portrait set into the gutter between them, each column's text
// wrapping around the portrait's curved edge.
export default function AboutSpread({ content, image, imageAlt, renderText, fadeClassName = '' }: AboutSpreadProps) {
  const [left, right] = splitBlocks(normalizeBlocks(content))
  const text = (blocks: PortableTextBlock[]) => renderText
    ? <div className={`artist-spread-text type-body text-[#F3F1EB]/88 ${fadeClassName}`}>{renderText(blocks)}</div>
    : <PortableText value={blocks} className={`artist-spread-text type-body !max-w-none text-[#F3F1EB]/88 ${fadeClassName}`} />

  return (
    <div className="artist-spread">
      {image && (
        <figure className="artist-spread-figure">
          <Image
            src={urlFor(image).width(760).height(760).fit('crop').auto('format').url()}
            alt={imageAlt}
            fill
            className="object-cover"
            sizes="(min-width: 768px) 19rem, 70vw"
          />
          <span className="artist-spread-halftone" aria-hidden="true" />
        </figure>
      )}

      <div className="artist-spread-column artist-spread-column-left">
        {image && <span className="artist-spread-wrap artist-spread-wrap-left" aria-hidden="true" />}
        {text(left)}
      </div>

      <div className="artist-spread-column artist-spread-column-right">
        {image && <span className="artist-spread-wrap artist-spread-wrap-right" aria-hidden="true" />}
        {text(right)}
      </div>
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

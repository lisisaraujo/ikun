'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { PortableTextBlock } from '@portabletext/types'

type Span = { _type?: string; _key?: string; text?: string; marks?: string[] }
type Word = { start: number; end: number; left: number; right: number }
// The words on one side of the portrait, on one line. Those on the left start at
// the text margin like every other line; those on the right start at the portrait.
type Side = { start: number; end: number; left: number; wordSpacing: number }
type Layout = { rows: Side[][]; restStart: number; lineHeight: number; size: number; sink: number }

// Space between the letters and the portrait, and the empty part of a line's
// height above and below its letters.
const GAP = 7
const LINE_INSET = 6
// Extra space allowed between two words to fill the room beside the portrait.
const MAX_STRETCH = 4
// Portrait sizes to compare, as shares of the text width, and how much of the
// portrait may be below the first line. Values under `usual` are only for very
// narrow screens, where a long word would otherwise leave one side empty.
const SIZES = { min: 0.3, usual: 0.38, max: 0.5 }
const SINKS = { min: 0.28, usual: 0.36, max: 0.48 }
const EMPTY_SIDE_COST = 1e6
const UNUSUAL_COST = 1e5

interface MoonParagraphProps {
  block: PortableTextBlock
  renderText: (blocks: PortableTextBlock[]) => ReactNode
}

// Part of a paragraph, with its bold, italics and links intact.
function sliceBlock(block: PortableTextBlock, start: number, end = Infinity): PortableTextBlock {
  let offset = 0
  const children: Span[] = []
  for (const child of (block.children ?? []) as Span[]) {
    const text = child.text ?? ''
    const part = text.slice(Math.max(0, start - offset), Math.max(0, end - offset))
    if (part) children.push({ ...child, text: part })
    offset += text.length
  }
  return { ...block, _key: `${block._key}-${start}`, children } as PortableTextBlock
}

// Where each word sits in an unwrapped copy of the paragraph.
function measureWords(element: HTMLElement): Word[] {
  const nodes: { node: Node; start: number }[] = []
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  let text = ''
  while (walker.nextNode()) {
    nodes.push({ node: walker.currentNode, start: text.length })
    text += walker.currentNode.textContent ?? ''
  }
  const range = document.createRange()
  const rect = (index: number) => {
    let n = nodes.length - 1
    while (nodes[n].start > index) n--
    range.setStart(nodes[n].node, index - nodes[n].start)
    range.setEnd(nodes[n].node, index - nodes[n].start + 1)
    return range.getBoundingClientRect()
  }
  return [...text.matchAll(/\S+/g)].map((match) => {
    const end = match.index + match[0].length
    return { start: match.index, end, left: rect(match.index).left, right: rect(end - 1).right }
  })
}

// Fills the lines beside the portrait with whole words, choosing the breaks
// that leave the least empty space.
function fillRows(words: Word[], width: number, size: number, sink: number, lineHeight: number) {
  const radius = size / 2 + GAP
  const slots: { isLeft: boolean; room: number }[] = []
  for (let row = 0; ; row++) {
    const upper = size / 2 - sink + row * lineHeight + LINE_INSET
    if (upper >= radius) break
    const room = width / 2 - Math.sqrt(radius ** 2 - Math.max(0, upper) ** 2)
    slots.push({ isLeft: true, room }, { isLeft: false, room })
  }

  type Path = { cost: number; sides: (Side | null)[] }
  let paths = new Map<number, Path>([[0, { cost: 0, sides: [] }]])
  for (const { isLeft, room } of slots) {
    const next = new Map<number, Path>()
    const add = (to: number, path: Path, cost: number, side: Side | null) => {
      const known = next.get(to)
      if (!known || path.cost + cost < known.cost) next.set(to, { cost: path.cost + cost, sides: [...path.sides, side] })
    }
    for (const [from, path] of paths) {
      add(from, path, EMPTY_SIDE_COST, null)
      for (let to = from + 1; to <= words.length; to++) {
        const slack = room - (words[to - 1].right - words[from].left)
        if (slack < 0) break
        const spaces = to - from - 1
        const wordSpacing = spaces ? Math.min(MAX_STRETCH, slack / spaces) : 0
        add(to, path, (slack - wordSpacing * spaces) ** 2 + wordSpacing ** 2 * 4, {
          start: words[from].start, end: words[to - 1].end, left: isLeft ? 0 : width - room, wordSpacing,
        })
      }
    }
    paths = next
  }

  let best: { cost: number; end: number; sides: (Side | null)[] } | null = null
  for (const [end, { cost, sides }] of paths) {
    if (!best || cost < best.cost) best = { cost, end, sides }
  }
  return best
}

function computeLayout(words: Word[], width: number, lineHeight: number): Layout | null {
  let best: { cost: number; layout: Layout } | null = null
  for (let size = Math.round(width * SIZES.min); size <= width * SIZES.max; size += 2) {
    for (let sink = Math.round(size * SINKS.min); sink <= size * SINKS.max; sink += 2) {
      const filled = fillRows(words, width, size, sink, lineHeight)
      if (!filled) continue
      const cost = filled.cost
        + Math.max(0, SIZES.usual - size / width) * UNUSUAL_COST
        + Math.max(0, SINKS.usual - sink / size) * UNUSUAL_COST
      if (best && cost >= best.cost) continue
      const rows: Side[][] = []
      filled.sides.forEach((side, slot) => {
        const row = (rows[Math.floor(slot / 2)] ??= [])
        if (side) row.push(side)
      })
      best = {
        cost,
        layout: { rows, restStart: words[filled.end]?.start ?? Infinity, lineHeight, size, sink },
      }
    }
  }
  return best?.layout ?? null
}

// Phones: the portrait sinks into the first lines of this paragraph like a moon
// into the sea. CSS wraps text along only one side of a shape, so the few lines
// that meet the portrait are split here; the rest is ordinary text. On wider
// screens the paragraph renders normally.
export default function MoonParagraph({ block, renderText }: MoonParagraphProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<Layout | null>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    let active = true
    let lastWidth = -1
    const update = () => {
      const copy = copyRef.current
      if (!active || !copy) return
      const next = copy.offsetParent === null
        ? null
        : computeLayout(measureWords(copy), root.clientWidth, parseFloat(getComputedStyle(root).lineHeight))
      setLayout(next)
      // The portrait is outside this paragraph; it follows these.
      const spread = root.closest<HTMLElement>('.artist-spread')
      if (next) {
        spread?.style.setProperty('--moon-size', `${next.size}px`)
        spread?.style.setProperty('--moon-sink', `${next.sink}px`)
      }
    }
    const observer = new ResizeObserver(() => {
      if (root.clientWidth === lastWidth) return
      lastWidth = root.clientWidth
      update()
    })
    observer.observe(root)
    document.fonts.ready.then(update)
    return () => {
      active = false
      observer.disconnect()
    }
  }, [])

  return (
    <div ref={rootRef} className="type-body">
      <div className="moon-measure" aria-hidden="true">
        <div ref={copyRef} className="moon-line">{renderText([block])}</div>
      </div>
      {layout ? (
        <>
          {layout.rows.map((sides, row) => (
            <div key={row} className="relative" style={{ height: layout.lineHeight }}>
              {sides.map(({ start, end, left, wordSpacing }) => (
                <div
                  key={start}
                  className="moon-line absolute top-0"
                  style={{ left, wordSpacing }}
                >
                  {renderText([sliceBlock(block, start, end)])}
                </div>
              ))}
            </div>
          ))}
          {layout.restStart < Infinity && renderText([sliceBlock(block, layout.restStart)])}
        </>
      ) : renderText([block])}
    </div>
  )
}

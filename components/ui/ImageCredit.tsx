import type { SanityImage } from '@/types/sanity'

interface ImageCreditProps {
  image?: (SanityImage & { credit?: string }) | null
  className?: string
}

function formatCreditDate(value: string) {
  return value.slice(0, 4)
}

export default function ImageCredit({ image, className = '' }: ImageCreditProps) {
  const photographer = image?.photographerName ?? image?.credit
  if (!image || (!image.creditDate && !photographer)) return null

  const credit = [
    image.creditDate ? formatCreditDate(image.creditDate) : null,
    photographer ? `© ${photographer}` : null,
  ].filter(Boolean).join(' ')

  return (
    <span
      className={`image-credit type-meta pointer-events-none absolute bottom-1 right-1 z-20 max-w-[72%] px-0 py-0 text-right text-[#C9C9C9] sm:bottom-2 sm:right-2 ${className}`}
    >
      {credit}
    </span>
  )
}

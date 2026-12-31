import type { SanityImage } from '@/types/sanity'

interface ImageCreditProps {
  image?: SanityImage | null
  className?: string
}

function formatCreditDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function ImageCredit({ image, className = '' }: ImageCreditProps) {
  if (!image?.creditDate || !image.photographerName) return null

  return (
    <span
      className={`type-meta pointer-events-none absolute bottom-2 right-2 z-20 bg-black/55 px-2 py-1 text-right text-[#F3F1EB]/86 backdrop-blur-sm ${className}`}
    >
      {formatCreditDate(image.creditDate)} © {image.photographerName}
    </span>
  )
}

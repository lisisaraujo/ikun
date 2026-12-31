type ArrowDirection = 'left' | 'right'

interface ArrowProps {
  direction?: ArrowDirection
  className?: string
}

/** Shared thin chevron for navigation and directional links. */
export default function Arrow({ direction = 'right', className = '' }: ArrowProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`inline-block shrink-0 fill-none stroke-current ${className}`}
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === 'left' ? 'M12.5 4l-6 6 6 6' : 'M7.5 4l6 6-6 6'} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

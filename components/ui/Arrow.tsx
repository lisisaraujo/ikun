import { GiBarbedArrow } from 'react-icons/gi'

type ArrowDirection = 'left' | 'right'

interface ArrowProps {
  direction?: ArrowDirection
  className?: string
}

/** Shared barbed arrow mark for navigation and directional links. */
export default function Arrow({ direction = 'right', className = '' }: ArrowProps) {
  return (
    <GiBarbedArrow
      className={`inline-block shrink-0 ${direction === 'left' ? 'rotate-[135deg]' : 'rotate-[-45deg]'} ${className}`}
      aria-hidden="true"
    />
  )
}

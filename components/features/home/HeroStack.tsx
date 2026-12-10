import HeroSection from './HeroSection'
import HeroVideo from './HeroVideo'

interface HeroStackProps {
  playbackId: string | null
}

export default function HeroStack({ playbackId }: HeroStackProps) {
  return (
    <HeroSection>
      <div className="absolute inset-0 overflow-hidden">
        {playbackId && <HeroVideo playbackId={playbackId} />}
      </div>
    </HeroSection>
  )
}

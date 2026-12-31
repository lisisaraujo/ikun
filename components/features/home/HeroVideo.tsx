'use client'

import { useEffect, useRef, useState } from 'react'
import MuxPlayer from '@mux/mux-player-react'
import type { MuxPlayerRefAttributes, MuxPlayerCSSProperties } from '@mux/mux-player-react'

interface HeroVideoProps {
  playbackId: string
}

// Hides Mux's own control bar entirely and makes the video fill its
// container edge-to-edge (like object-fit: cover on a real <video>) —
// className alone can't reach inside the player's shadow DOM.
const playerStyle: MuxPlayerCSSProperties = {
  '--controls': 'none',
  '--media-object-fit': 'cover',
  '--media-object-position': 'center',
  width: '100%',
  height: '100%',
  pointerEvents: 'none',
}

export default function HeroVideo({ playbackId }: HeroVideoProps) {
  const playerRef = useRef<MuxPlayerRefAttributes>(null)
  const [playing, setPlaying] = useState(true)
  const [revealed, setRevealed] = useState(false)
  const playingRef = useRef(playing)
  // Tracks whether the current paused state was caused by scrolling away
  // (vs. the user clicking pause), so scrolling back never overrides a manual pause
  const autoPaused = useRef(false)

  const togglePlay = () => {
    if (playing) {
      playerRef.current?.pause()
      playingRef.current = false
      setPlaying(false)
      autoPaused.current = false
    } else {
      playerRef.current?.play()
      playingRef.current = true
      setPlaying(true)
    }
  }

  // Stops playback once the hero has scrolled fully out of view (so it
  // does not keep decoding off-screen),
  // and resumes it if scrolled back — unless the user paused it themselves.
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const pastHero = window.scrollY >= window.innerHeight

      if (pastHero && playingRef.current) {
        playerRef.current?.pause()
        playingRef.current = false
        setPlaying(false)
        autoPaused.current = true
      } else if (!pastHero && !playingRef.current && autoPaused.current) {
        playerRef.current?.play()
        playingRef.current = true
        setPlaying(true)
        autoPaused.current = false
      }
    }

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) window.cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="absolute inset-0 overflow-hidden">
      <MuxPlayer
        ref={playerRef}
        playbackId={playbackId}
        streamType="on-demand"
        autoPlay
        muted
        loop
        playsInline
        thumbnailTime={0}
        title="Hero background video"
        style={playerStyle}
        onPlaying={() => setRevealed(true)}
      />

      {/* Blocks pointer events (mouse, touch, keyboard focus) from ever reaching
          the player itself, so the only way to play/pause is the button below */}
      <div className="absolute inset-0 z-10 pointer-events-auto" />

      {/* Fades the bottom of the footage into the black section below, so the
          frame edge never reads as a hard line */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[30%] bg-gradient-to-b from-transparent to-[#000000]"
        aria-hidden="true"
      />

      {/* Black cover — lifted once the video is actually visible */}
      <div
        className={`absolute inset-0 z-20 bg-[#000000] transition-opacity duration-700 ${
          revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      />

      {/* Media controls cluster stays above the video while below global navigation. */}
      <div className="absolute bottom-6 right-6 z-contact flex items-center gap-2 md:bottom-10 md:right-10 lg:bottom-14 lg:right-14">
        <button
          onClick={togglePlay}
          aria-label={playing ? 'Pause video' : 'Play video'}
          className="flex items-center justify-center w-10 h-10 rounded-full bg-black/40 text-[#F3F1EB] hover:bg-black/60 hover:text-[#A06B43] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A06B43]/70"
        >
          {playing ? (
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
              <polygon points="5,3 19,12 5,21" />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}

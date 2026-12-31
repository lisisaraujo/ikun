import type { Metadata } from 'next'
import Link from 'next/link'
import Arrow from '@/components/ui/Arrow'
import { getAllEvents } from '@/lib/sanity/queries'
import Container from '@/components/layout/Container'
import Reveal from '@/components/ui/Reveal'
import KineticHeading from '@/components/ui/KineticHeading'
import SpiralRings from '@/components/features/projects/SpiralRings'
import { getEventSlug, isEventTouring } from '@/lib/calendar'

export const metadata: Metadata = {
  title: 'Calendar',
  description: 'Upcoming and past shows, workshops, talks and events by IKUN Mufutau Yusuf.',
}

function EventRow({
  event,
  delay = 0,
}: {
  event: { _id: string; title: string; date: string; city: string; country: string; tourStartDate?: string; tourEndDate?: string }
  delay?: number
}) {
  const d = new Date(event.date)
  const day = String(d.getDate()).padStart(2, '0')
  const mon = String(d.getMonth() + 1).padStart(2, '0')
  const yr = d.getFullYear()
  const loc = [event.city, event.country].filter(Boolean).join(', ')

  return (
    <Reveal delay={delay}>
      <Link href={`/events/${getEventSlug(event)}`} className="calendar-event-row group grid grid-cols-[7rem_minmax(0,1fr)] items-start gap-8 border-b border-[#1C2433]/20 py-8 transition-colors duration-300 hover:text-[#A06B43] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A06B43]/70 md:gap-12 md:py-10">
        <time dateTime={event.date} className="type-title font-light tabular-nums text-[#1C2433]">
          {day}
          <span className="type-meta mt-2 block font-normal text-[#1C2433]/60">{mon}.{yr}</span>
        </time>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="type-heading text-[#1C2433]">{event.title}</h2>
            {isEventTouring(event) && (
              <span className="type-meta inline-flex rounded-full border border-[#1C2433]/45 px-2 py-1 text-[#1C2433]/75">
                Touring now
              </span>
            )}
          </div>
          {loc && <p className="type-body mt-2 text-[#1C2433]/68">{loc}</p>}
        </div>
      </Link>
    </Reveal>
  )
}

export default async function CalendarPage() {
  const events = await getAllEvents()

  const now = new Date(); now.setHours(0, 0, 0, 0)
  const past = events.filter((e) => new Date(e.date) < now)

  return (
    <div className="min-h-screen bg-[#8B5F3C]">
      {/* Back link shares the top navigation row with the logo and menu. */}
      <div className="fixed left-0 right-0 top-5 z-40 pointer-events-none md:top-4">
        <div className="mx-auto max-w-6xl px-6 md:px-10 lg:px-16">
          <Link
            href="/#calendar"
            className="type-meta pointer-events-auto inline-flex items-center gap-2 text-[#1C2433] [@media(hover:hover)]:opacity-60 transition-opacity duration-200 hover:opacity-100"
          >
            <Arrow direction="left" className="h-3.5 w-3.5" />
            Back
          </Link>
        </div>
      </div>

      <Container className="pt-40 md:pt-48 pb-24">
        {/* Header — a small spiral accent (the same motif that spins under
            each Projects card and floats through that section's background)
            keeps this page visually tied to the rest of the site rather
            than reading as a plain generic listing. */}
        <div className="relative mb-14 max-w-2xl md:mb-20">
          <div
            className="hidden md:block absolute -top-6 -left-14 w-16 h-16 opacity-[0.18] animate-spin-slow pointer-events-none"
            aria-hidden="true"
          >
            <SpiralRings className="w-full h-full" />
          </div>
          <KineticHeading as="h1" className="type-display mb-5 font-light text-[#1C2433]">Past events</KineticHeading>
        </div>

        <section id="past-events">
          {past.length === 0 ? (
            <p className="type-body mx-auto py-8 text-center text-[#1C2433]/70">No past events yet.</p>
          ) : (
            <div className="max-w-4xl border-t border-[#1C2433]/20">
              {past.map((event, i) => (
                <EventRow key={event._id} event={event} delay={i * 60} />
              ))}
            </div>
          )}
        </section>
      </Container>
    </div>
  )
}

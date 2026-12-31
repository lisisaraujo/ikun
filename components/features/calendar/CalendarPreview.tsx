'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import Arrow from '@/components/ui/Arrow'
import Reveal from '@/components/ui/Reveal'
import { getEventSlug, isEventTouring } from '@/lib/calendar'
import type { CalendarEvent } from '@/types/sanity'

interface CalendarPreviewProps {
  events: CalendarEvent[]
}

function monthKey(value: string) {
  return value.slice(0, 7)
}

function formatMonth(value: string) {
  const [year, month] = value.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('en-IE', {
    month: 'long',
    year: 'numeric',
  })
}

export default function CalendarPreview({ events }: CalendarPreviewProps) {
  const months = useMemo(
    () => Array.from(new Set(events.map((event) => monthKey(event.date)))),
    [events],
  )
  const [selectedMonth, setSelectedMonth] = useState(months[0] ?? '')
  const activeMonth = months.includes(selectedMonth) ? selectedMonth : (months[0] ?? '')
  const selectedMonthIndex = months.indexOf(activeMonth)
  const visibleEvents = events.filter((event) => monthKey(event.date) === activeMonth)

  function moveMonth(direction: -1 | 1) {
    const nextMonth = months[selectedMonthIndex + direction]
    if (nextMonth) setSelectedMonth(nextMonth)
  }

  return (
    <section aria-label="Events" className="home-page-gutter home-section z-calendar relative sticky top-0 flex flex-col justify-start overflow-hidden pb-6 pt-6 md:pt-8">
      <div className="mx-auto w-full max-w-[64rem]">
        <div className="animate-fadeIn grid grid-cols-1 gap-3">
          {events.length === 0 ? (
            <p className="editorial-frame bg-[#000000]/12 px-6 py-10 text-sm uppercase tracking-widest text-[#8B5F3C]/45">
              No upcoming events.
            </p>
          ) : (
            <>
              <div className="mx-auto mb-4 flex w-full max-w-[52rem] items-center justify-center gap-8 px-5 md:mb-6 md:px-8">
                <button
                  type="button"
                  aria-label="Previous month"
                  disabled={selectedMonthIndex <= 0}
                  onClick={() => moveMonth(-1)}
                  className="inline-flex h-10 w-10 items-center justify-center text-[#F3F1EB] transition-colors duration-200 hover:text-[#A06B43] disabled:pointer-events-none disabled:opacity-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A06B43]/60"
                >
                  <Arrow direction="left" className="h-5 w-5" />
                </button>
                <h2 aria-live="polite" className="type-heading normal-case text-center text-[#A06B43]">
                  {formatMonth(selectedMonth)}
                </h2>
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={selectedMonthIndex >= months.length - 1}
                  onClick={() => moveMonth(1)}
                  className="inline-flex h-10 w-10 items-center justify-center text-[#F3F1EB] transition-colors duration-200 hover:text-[#A06B43] disabled:pointer-events-none disabled:opacity-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A06B43]/60"
                >
                  <Arrow className="h-5 w-5" />
                </button>
              </div>

              {visibleEvents.map((event, i) => {
              const d = new Date(event.date)
              const day = d.toLocaleDateString('en-IE', { day: '2-digit' })
              const monthYear = d.toLocaleDateString('en-IE', { month: 'short', year: 'numeric' })
              const loc = [event.city, event.country].filter(Boolean).join(', ')
              return (
                <Reveal key={event._id} delay={i * 80}>
                  <Link href={`/events/${getEventSlug(event)}`} className="calendar-event group mx-auto grid w-full max-w-[52rem] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-5 px-5 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A06B43]/70 md:gap-8 md:px-8 md:py-6">
                    <div className="relative z-10 flex min-w-0 items-baseline justify-center gap-2 whitespace-nowrap text-center">
                      <time dateTime={event.date} className="type-display block whitespace-nowrap text-[clamp(1.8rem,3vw,3rem)] text-[#F3F1EB] transition-colors duration-500 group-hover:text-[#A06B43]">
                        {day}
                      </time>
                      <span className="type-meta text-[#C9C9C9] transition-colors duration-500 group-hover:text-[#A06B43]">
                        {monthYear}
                      </span>
                    </div>

                    <div className="relative z-10 flex min-w-0 flex-wrap items-baseline justify-start gap-x-4 gap-y-1 text-left">
                      <div className="flex flex-wrap items-baseline justify-start gap-x-3 gap-y-1">
                        <h3 className="type-heading max-w-6xl text-[#F3F1EB] transition-colors duration-500 group-hover:text-[#A06B43]">
                          {event.title}
                        </h3>
                        {isEventTouring(event) && (
                          <span className="type-meta inline-flex rounded-full border border-[#A06B43]/70 px-2 py-1 text-[#A06B43]">
                            Touring now
                          </span>
                        )}
                      </div>
                      <p className="type-small max-w-[32rem] text-[#C9C9C9] transition-colors duration-500 group-hover:text-[#A06B43]">
                        {[event.venue, loc].filter(Boolean).join(' · ')}
                      </p>
                    </div>

                  </Link>
                </Reveal>
              )
              })}
            </>
          )}
        </div>

        <div className="mx-auto mt-4 flex w-full max-w-[52rem] justify-end">
          <Link
            href="/calendar#past-events"
            className="type-label inline-flex items-center gap-2 normal-case text-[#F3F1EB] transition-[color,opacity] duration-200 hover:text-[#A06B43] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A06B43]/60"
          >
            Past events
            <Arrow className="h-4 w-4" />
          </Link>
        </div>

      </div>
    </section>
  )
}

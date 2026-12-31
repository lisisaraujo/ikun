import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Arrow from '@/components/ui/Arrow'
import Container from '@/components/layout/Container'
import ImageCredit from '@/components/ui/ImageCredit'
import { getAllEvents, getEventBySlug } from '@/lib/sanity/queries'
import { getEventSlug, isEventTouring } from '@/lib/calendar'
import { urlFor } from '@/lib/sanity/image'

interface Props {
  params: Promise<{ slug: string }>
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export async function generateStaticParams() {
  const events = await getAllEvents()
  return events.map((event) => ({ slug: getEventSlug(event) }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const event = await getEventBySlug(slug)
  if (!event) return {}
  return {
    title: event.title,
    description: [event.venue, event.city, event.country].filter(Boolean).join(' · '),
  }
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params
  const event = await getEventBySlug(slug)
  if (!event) notFound()

  const location = [event.venue, event.city, event.country].filter(Boolean).join(' · ')
  const imageUrl = event.image
    ? urlFor(event.image).width(1600).height(1000).fit('crop').auto('format').url()
    : null

  return (
    <main className="min-h-screen bg-[#000000] text-[#F3F1EB]">
      <div className="fixed left-6 top-6 z-30 md:left-10 lg:left-16">
        <Link
          href="/#calendar"
          className="type-label inline-flex items-center gap-2 text-[#F3F1EB] transition-colors duration-200 hover:text-[#A06B43]"
        >
          <Arrow direction="left" className="h-4 w-4" />
          Back to calendar
        </Link>
      </div>

      <Container className="pt-32 pb-24 md:pt-44 md:pb-32">
        <header className="grid gap-12 border-b border-[#F3F1EB]/15 pb-12 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-20 md:pb-16">
          <div>
            <p className="type-meta mb-5 text-[#A06B43]">Event</p>
            <h1 className="type-display max-w-4xl text-[#F3F1EB]">{event.title}</h1>
            {isEventTouring(event) && (
              <span className="type-label mt-7 inline-flex rounded-full border border-[#A06B43] px-3 py-2 text-[#A06B43]">
                Touring now
              </span>
            )}
          </div>

          <aside className="self-end">
            <dl className="space-y-5">
              <div>
                <dt className="type-meta text-[#C9C9C9]/65">When</dt>
                <dd className="type-body mt-1 text-[#F3F1EB]">{formatDate(event.date)}</dd>
              </div>
              <div>
                <dt className="type-meta text-[#C9C9C9]/65">Where</dt>
                <dd className="type-body mt-1 text-[#F3F1EB]">{location}</dd>
              </div>
            </dl>
          </aside>
        </header>

        <div className="grid gap-12 pt-12 md:grid-cols-2 md:gap-20 md:pt-16">
          <div className="order-2 self-center md:order-1">
            {event.description ? (
              <p className="type-body max-w-[38rem] whitespace-pre-line text-[#F3F1EB]/80">{event.description}</p>
            ) : (
              <p className="type-body text-[#F3F1EB]/60">More information about this event will be announced soon.</p>
            )}
          </div>

          {imageUrl ? (
            <figure className="relative order-1 overflow-hidden bg-[#1C2433] md:order-2">
              <Image
                src={imageUrl}
                alt={event.title}
                width={1600}
                height={1000}
                sizes="(min-width: 768px) 65vw, 100vw"
                className="block h-auto w-full object-cover"
              />
              <ImageCredit image={event.image} />
            </figure>
          ) : (
            <div className="order-1 flex min-h-64 items-center justify-center bg-[#1C2433] px-8 text-center md:order-2 md:min-h-96">
              <p className="type-meta text-[#C9C9C9]/60">Event image coming soon</p>
            </div>
          )}
        </div>
      </Container>
    </main>
  )
}

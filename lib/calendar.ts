import type { CalendarEvent } from '@/types/sanity'

export function getEventSlug(event: Pick<CalendarEvent, 'title' | 'slug' | '_id'>) {
  return event.slug?.current || event.title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || event._id
}

function dateOnly(value: string) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  return new Date(year, month - 1, day).getTime()
}

export function isEventTouring(
  event: Pick<CalendarEvent, 'tourStartDate' | 'tourEndDate'>,
  now = new Date(),
) {
  if (!event.tourStartDate || !event.tourEndDate) return false

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return today >= dateOnly(event.tourStartDate) && today <= dateOnly(event.tourEndDate)
}

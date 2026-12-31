import { defineField, defineType } from 'sanity'
import { retired } from '../lib/retired'
import { imageCreditFields } from './shared/imageCreditFields'

export default defineType({
  name: 'calendarEvent',
  title: 'Calendar Event',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'venue',
      title: 'Venue',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'city',
      title: 'City',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'country',
      title: 'Country',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({ name: 'eventType', title: 'Event type', type: 'string', ...retired('Not shown on the website.') }),
    defineField({ name: 'image', title: 'Photo', type: 'image', options: { hotspot: true }, fields: imageCreditFields, ...retired('Not shown on the website.') }),
    defineField({ name: 'ticketLink', title: 'Ticket link', type: 'url', ...retired('Not shown on the website.') }),
    defineField({ name: 'description', title: 'Description', type: 'text', ...retired('Not shown on the website.') }),
  ],
  preview: {
    select: { title: 'title', date: 'date', venue: 'venue', city: 'city' },
    prepare({ title, date, venue, city }) {
      const day = date ? new Date(date).toLocaleDateString('en-IE') : ''
      return { title, subtitle: [day, venue, city].filter(Boolean).join(' · ') }
    },
  },
  orderings: [
    {
      title: 'Date (newest first)',
      name: 'dateDesc',
      by: [{ field: 'date', direction: 'desc' }],
    },
    {
      title: 'Date (oldest first)',
      name: 'dateAsc',
      by: [{ field: 'date', direction: 'asc' }],
    },
  ],
})

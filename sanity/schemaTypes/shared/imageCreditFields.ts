import { defineField } from 'sanity'

// Reused by every image field so credits stay consistent across the Studio.
export const imageCreditFields = [
  defineField({
    name: 'creditDate',
    title: 'Credit date',
    type: 'date',
    validation: (Rule) => Rule.required(),
  }),
  defineField({
    name: 'photographerName',
    title: "Photographer's name",
    type: 'string',
    validation: (Rule) => Rule.required(),
  }),
]

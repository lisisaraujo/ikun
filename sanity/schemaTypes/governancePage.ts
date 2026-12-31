import { defineField, defineType } from 'sanity'

// Singleton — kept for a future page; the website does not show it yet.
export default defineType({
  name: 'governancePage',
  title: 'Governance & legal',
  type: 'document',
  fields: [
    defineField({
      name: 'governance',
      title: 'Governance & legal',
      description: 'Not on the website yet. You can already write it here.',
      type: 'array',
      of: [{ type: 'block' }],
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Governance & legal' }
    },
  },
})

import { defineField, defineType } from 'sanity'

// Singleton — the /privacy page.
export default defineType({
  name: 'privacyPage',
  title: 'Privacy policy',
  type: 'document',
  fields: [
    defineField({
      name: 'policy',
      title: 'Privacy policy',
      description: 'While this is empty, the website shows its built-in policy.',
      type: 'array',
      of: [{ type: 'block' }],
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Privacy policy' }
    },
  },
})

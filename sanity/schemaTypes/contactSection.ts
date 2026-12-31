import { defineField, defineType } from 'sanity'

// Singleton — the Contact section: email, social links and press.
export default defineType({
  name: 'contactSection',
  title: 'Contact',
  type: 'document',
  fields: [
    defineField({ name: 'email', title: 'Contact email', type: 'string', validation: (Rule) => Rule.email() }),
    defineField({ name: 'instagramUrl', title: 'Instagram link', type: 'url' }),
    defineField({ name: 'youtubeUrl', title: 'YouTube link', type: 'url' }),
    defineField({ name: 'vimeoUrl', title: 'Vimeo link', type: 'url' }),
    defineField({
      name: 'pressItems',
      title: 'In the press',
      description: 'The website shows the first three. Drag to reorder.',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'pressItem',
          title: 'Press item',
          fields: [
            defineField({ name: 'headline', title: 'Headline', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'publication', title: 'Publication', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'url', title: 'Link', type: 'url' }),
          ],
          preview: {
            select: { title: 'headline', subtitle: 'publication' },
          },
        },
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Contact' }
    },
  },
})

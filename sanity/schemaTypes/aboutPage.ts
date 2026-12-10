import { defineField, defineType } from 'sanity'

// Singleton document — one "About" page managed via Sanity
export default defineType({
  name: 'aboutPage',
  title: 'About Page',
  type: 'document',
  fields: [
    defineField({
      name: 'bio',
      title: 'Biography',
      type: 'array',
      of: [{ type: 'block' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'photo',
      title: 'Photo',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'photoCaption',
      title: 'Photo Caption',
      type: 'string',
    }),
    defineField({
      name: 'team',
      title: 'Team',
      description: 'Key collaborators shown in the About section\'s Team tab, in this order.',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'teamMember',
          title: 'Team member',
          fields: [
            defineField({ name: 'name', title: 'Name', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'role', title: 'Role', type: 'string' }),
            defineField({ name: 'bio', title: 'Short biography', type: 'text', rows: 4 }),
            defineField({ name: 'photo', title: 'Photo', type: 'image', options: { hotspot: true } }),
            defineField({ name: 'photoCredit', title: 'Photo credit', type: 'string' }),
          ],
          preview: {
            select: { title: 'name', subtitle: 'role', media: 'photo' },
          },
        },
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: 'About Page' }
    },
  },
})

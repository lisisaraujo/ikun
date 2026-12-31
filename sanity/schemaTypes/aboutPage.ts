import { defineField, defineType } from 'sanity'
import { imageCreditFields } from './shared/imageCreditFields'

// Singleton — the About section. Its groups follow the section's tabs.
export default defineType({
  name: 'aboutPage',
  title: 'About',
  type: 'document',
  groups: [
    { name: 'company', title: 'Ikùn', default: true },
    { name: 'artist', title: 'Mufutau Yusuf' },
    { name: 'team', title: 'Team' },
  ],
  fields: [
    defineField({
      name: 'companyText',
      title: 'Ikùn text',
      group: 'company',
      description: 'On phones, the first paragraph wraps the photo and the second starts above “Read more”.',
      type: 'array',
      of: [{ type: 'block' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'companyPhoto',
      title: 'Ikùn photo',
      group: 'company',
      description: 'Shown in a circle beside the Ikùn text.',
      type: 'image',
      options: { hotspot: true },
      fields: imageCreditFields,
    }),
    defineField({
      name: 'companyPhotoCaption',
      title: 'Ikùn photo description',
      group: 'company',
      description: 'Not visible on the page. Read aloud to people using a screen reader.',
      type: 'string',
    }),
    defineField({
      name: 'bio',
      title: 'Mufutau Yusuf biography',
      group: 'artist',
      type: 'array',
      of: [{ type: 'block' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'photo',
      title: 'Mufutau Yusuf photo',
      group: 'artist',
      description: 'Shown in a circle beside the Mufutau Yusuf text.',
      type: 'image',
      options: { hotspot: true },
      fields: imageCreditFields,
    }),
    defineField({
      name: 'photoCaption',
      title: 'Mufutau Yusuf photo description',
      group: 'artist',
      description: 'Not visible on the page. Read aloud to people using a screen reader.',
      type: 'string',
    }),
    defineField({
      name: 'team',
      title: 'Team members',
      group: 'team',
      description: 'Their names appear in a row, in this order. Drag to reorder. The first one is shown first.',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'teamMember',
          title: 'Team member',
          fields: [
            defineField({ name: 'name', title: 'Name', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'role', title: 'Role', type: 'string' }),
            defineField({ name: 'bio', title: 'Biography', type: 'text', rows: 6 }),
            defineField({ name: 'photo', title: 'Photo', type: 'image', options: { hotspot: true }, fields: imageCreditFields }),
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
      return { title: 'About' }
    },
  },
})

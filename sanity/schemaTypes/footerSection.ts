import { defineField, defineType } from 'sanity'
import { imageCreditFields } from './shared/imageCreditFields'

// Singleton — the "Supported by" logos in the footer.
export default defineType({
  name: 'footerSection',
  title: 'Footer',
  type: 'document',
  fields: [
    defineField({
      name: 'partners',
      title: 'Supported by',
      description: 'Partners and funders, in this order. Without a logo, the name is shown instead.',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'partner',
          title: 'Partner or funder',
          fields: [
            defineField({ name: 'name', title: 'Name', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'logo', title: 'Logo', type: 'image', options: { hotspot: true }, fields: imageCreditFields }),
            defineField({ name: 'url', title: 'Website', type: 'url' }),
          ],
          preview: {
            select: { title: 'name', media: 'logo' },
          },
        },
      ],
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Footer' }
    },
  },
})

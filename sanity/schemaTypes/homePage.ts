import { defineField, defineType } from 'sanity'
import { retired } from '../lib/retired'

// Singleton — the video at the top of the home page.
export default defineType({
  name: 'homePage',
  title: 'Hero video',
  type: 'document',
  fields: [
    defineField({
      name: 'heroMuxPlaybackId',
      title: 'Hero video (Mux playback ID)',
      type: 'string',
      description: 'Playback ID from your Mux asset, e.g. M02clBfd7hK01r1BzwLj95ji9CE5p01uAjK8tkn00rLhpes',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'introText',
      title: 'Ikùn text (old place)',
      type: 'array',
      of: [{ type: 'block' }],
      ...retired('Moved to About → Ikùn. The website uses this copy only while the new field is empty.'),
    }),
    defineField({ name: 'introHeading', title: 'Intro heading', type: 'string', ...retired('Not shown on the website.') }),
    defineField({ name: 'heroVideoUrl', title: 'Hero video URL', type: 'string', ...retired('Replaced by the Mux playback ID.') }),
  ],
  preview: {
    prepare() {
      return { title: 'Hero video' }
    },
  },
})

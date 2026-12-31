import type { StructureBuilder, StructureResolver } from 'sanity/structure'
import { apiVersion } from './env'

// Documents that exist exactly once, always with their type name as ID.
export const SINGLETONS = ['homePage', 'aboutPage', 'contactSection', 'footerSection', 'privacyPage', 'governancePage']

const COLLECTIONS = ['project', 'calendarEvent', 'ironuPost']

const singleton = (S: StructureBuilder, type: string, title: string) =>
  S.listItem().title(title).id(type).child(S.document().schemaType(type).documentId(type).title(title))

const events = (S: StructureBuilder, title: string, comparison: string, direction: 'asc' | 'desc') =>
  S.listItem()
    .title(title)
    .schemaType('calendarEvent')
    .child(
      S.documentTypeList('calendarEvent')
        .title(title)
        .apiVersion(apiVersion)
        .filter(`_type == "calendarEvent" && dateTime(date) ${comparison} dateTime(string::split(string(now()), "T")[0] + "T00:00:00Z")`)
        .defaultOrdering([{ field: 'date', direction }]),
    )

// Follows the website from top to bottom.
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Website')
    .items([
      singleton(S, 'homePage', 'Hero video'),
      singleton(S, 'aboutPage', 'About'),
      S.documentTypeListItem('project')
        .title('Projects')
        .child(S.documentTypeList('project').title('Projects').defaultOrdering([{ field: 'year', direction: 'desc' }])),
      S.listItem()
        .title('Calendar')
        .id('calendar')
        .child(
          S.list()
            .title('Calendar')
            .items([
              events(S, 'Upcoming events', '>=', 'asc').id('upcoming'),
              events(S, 'Past events', '<', 'desc').id('past'),
              S.divider(),
              S.documentTypeListItem('calendarEvent').title('All events'),
            ]),
        ),
      S.documentTypeListItem('ironuPost')
        .title('Ìrònú')
        .child(S.documentTypeList('ironuPost').title('Ìrònú').defaultOrdering([{ field: 'date', direction: 'desc' }])),
      singleton(S, 'contactSection', 'Contact'),
      singleton(S, 'footerSection', 'Footer'),

      S.divider(),

      singleton(S, 'privacyPage', 'Privacy policy'),
      singleton(S, 'governancePage', 'Governance & legal'),

      // Any schema type added later shows up here until it gets its own place.
      ...S.documentTypeListItems().filter((item) => {
        const id = item.getId()
        return id != null && !SINGLETONS.includes(id) && !COLLECTIONS.includes(id)
      }),
    ])

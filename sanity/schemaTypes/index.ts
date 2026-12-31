import { type SchemaTypeDefinition } from 'sanity'

import homePage from './homePage'
import aboutPage from './aboutPage'
import project from './project'
import calendarEvent from './calendarEvent'
import ironuPost from './ironuPost'
import contactSection from './contactSection'
import footerSection from './footerSection'
import privacyPage from './privacyPage'
import governancePage from './governancePage'

// In the order the sections appear on the website.
export const schema: { types: SchemaTypeDefinition[] } = {
  types: [homePage, aboutPage, project, calendarEvent, ironuPost, contactSection, footerSection, privacyPage, governancePage],
}

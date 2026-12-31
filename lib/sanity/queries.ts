import { sanityClient } from './client'
import type {
  SanityProject,
  CalendarEvent,
  IronuPost,
  AboutPage,
  HomePage,
  ContactSection,
  FooterSection,
  PrivacyPage,
} from '@/types/sanity'

// ── Projects ──────────────────────────────────────────────────────────────────

export async function getAllProjects(): Promise<SanityProject[]> {
  return sanityClient.fetch(
    `*[_type == "project"] | order(year desc) {
      _id, _createdAt, title, slug, year,
      coverImage, description, videoUrl
    }`
  )
}

export async function getProjectNavigationItems(): Promise<Array<{ title: string; slug: string; year: number }>> {
  return sanityClient.fetch(
    `*[_type == "project" && defined(slug.current)] | order(year desc, title asc) {
      title,
      "slug": slug.current,
      year
    }`
  )
}

export async function getProjectBySlug(slug: string): Promise<SanityProject | null> {
  return sanityClient.fetch(
    `*[_type == "project" && slug.current == $slug][0] {
      _id, _createdAt, title, slug, year,
      coverImage, description, featuredNote,
      credits[] { _key, role, name },
      commissionedBy,
      performanceDates[] {
        _key, label, venue, city, country, endDate,
        "startDate": coalesce(startDate, date)
      },
      images[] { _key, asset, hotspot, crop, alt, caption, credit, creditDate, photographerName },
      videoUrl
    }`,
    { slug }
  )
}

// ── Calendar Events ───────────────────────────────────────────────────────────

export async function getAllEvents(): Promise<CalendarEvent[]> {
  return sanityClient.fetch(
    `*[_type == "calendarEvent"] | order(date desc) {
      _id, _createdAt, title, slug, date, venue, city, country,
      tourStartDate, tourEndDate, image, ticketLink, description
    }`
  )
}

export async function getEventBySlug(slug: string): Promise<CalendarEvent | null> {
  const events = await getAllEvents()
  return events.find((event) => event.slug?.current === slug || event.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') === slug) ?? null
}

// ── Irònú Posts ───────────────────────────────────────────────────────────────

export async function getAllIronuPosts(): Promise<IronuPost[]> {
  return sanityClient.fetch(
    `*[_type == "ironuPost"] | order(date desc) {
      _id, _createdAt, title, slug, date, coverImage
    }`
  )
}

export async function getIronuPostBySlug(slug: string): Promise<IronuPost | null> {
  return sanityClient.fetch(
    `*[_type == "ironuPost" && slug.current == $slug][0] {
      _id, _createdAt, title, slug, date, coverImage, videoUrl, body
    }`,
    { slug }
  )
}

// ── Singleton pages ───────────────────────────────────────────────────────────

export async function getAboutPage(): Promise<AboutPage | null> {
  return sanityClient.fetch(
    `*[_type == "aboutPage" && _id == "aboutPage"][0] {
      _id, bio, photo, photoCaption, companyPhoto, companyPhotoCaption,
      "companyText": coalesce(companyText, *[_id == "homePage"][0].introText),
      team[] { _key, name, role, bio, photo, photoCredit }
    }`
  )
}

export async function getHomePage(): Promise<HomePage | null> {
  return sanityClient.fetch(
    `*[_type == "homePage" && _id == "homePage"][0] {
      _id, heroMuxPlaybackId
    }`
  )
}

export async function getContactSection(): Promise<ContactSection | null> {
  return sanityClient.fetch(
    `*[_type == "contactSection" && _id == "contactSection"][0] {
      _id, email, instagramUrl, youtubeUrl, vimeoUrl,
      pressItems[] { _key, publication, headline, url }
    }`
  )
}

export async function getFooterSection(): Promise<FooterSection | null> {
  return sanityClient.fetch(
    `*[_type == "footerSection" && _id == "footerSection"][0] {
      _id,
      partners[] { _key, name, logo, url }
    }`
  )
}

export async function getPrivacyPage(): Promise<PrivacyPage | null> {
  return sanityClient.fetch(
    `*[_type == "privacyPage" && _id == "privacyPage"][0] { _id, policy }`
  )
}

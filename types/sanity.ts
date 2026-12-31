import type { PortableTextBlock } from '@portabletext/types'

// Shared Sanity image type
export interface SanityImage {
  _type: 'image'
  asset: {
    _ref: string
    _type: 'reference'
  }
  hotspot?: {
    x: number
    y: number
    height: number
    width: number
  }
  crop?: {
    top: number
    bottom: number
    left: number
    right: number
  }
  creditDate?: string
  photographerName?: string
  caption?: string
  alt?: string
}

export interface SanitySlug {
  _type: 'slug'
  current: string
}

// Project sub-types
export interface ProjectCredit {
  _key: string
  role: string
  name: string
}

export interface ProjectPerformanceDate {
  _key: string
  label?: string
  venue?: string
  city?: string
  country?: string
  startDate: string   // ISO date string YYYY-MM-DD
  endDate?: string
}

export interface GalleryImage extends SanityImage {
  _key: string
  credit?: string
}

// Project
export interface SanityProject {
  _id: string
  _createdAt: string
  title: string
  slug: SanitySlug
  year: number
  coverImage?: SanityImage & { alt?: string }
  description: PortableTextBlock[]
  featuredNote?: PortableTextBlock[]
  credits?: ProjectCredit[]
  commissionedBy?: PortableTextBlock[]
  performanceDates?: ProjectPerformanceDate[]
  images?: GalleryImage[]
  videoUrl?: string
}

// Calendar Event
export interface CalendarEvent {
  _id: string
  _createdAt: string
  title: string
  slug?: SanitySlug
  date: string
  venue: string
  city: string
  country: string
  tourStartDate?: string
  tourEndDate?: string
  image?: SanityImage
  ticketLink?: string
  description?: string
}

// Ìrònú Post
export interface IronuPost {
  _id: string
  _createdAt: string
  title: string
  slug: SanitySlug
  date: string
  coverImage?: SanityImage
  videoUrl?: string
  body?: PortableTextBlock[]
}

export interface TeamMember {
  _key: string
  name: string
  role?: string
  bio?: string
  photo?: SanityImage
  photoCredit?: string
}

// About Page (singleton)
export interface AboutPage {
  _id: string
  companyText?: PortableTextBlock[]
  companyPhoto?: SanityImage
  companyPhotoCaption?: string
  bio: PortableTextBlock[]
  photo?: SanityImage
  photoCaption?: string
  team?: TeamMember[]
}

// Home Page (singleton)
export interface HomePage {
  _id: string
  heroMuxPlaybackId: string
}

export interface Partner {
  _key: string
  name: string
  logo?: SanityImage
  url?: string
}

export interface PressItem {
  _key: string
  publication: string
  headline: string
  url?: string
}

// Contact section (singleton)
export interface ContactSection {
  _id: string
  email?: string
  instagramUrl?: string
  youtubeUrl?: string
  vimeoUrl?: string
  pressItems?: PressItem[]
}

// Footer (singleton)
export interface FooterSection {
  _id: string
  partners?: Partner[]
}

// Privacy policy page (singleton)
export interface PrivacyPage {
  _id: string
  policy?: PortableTextBlock[]
}

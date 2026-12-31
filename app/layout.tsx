import type { Metadata } from 'next'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import SideNav from '@/components/layout/SideNav'
import BackgroundPattern from '@/components/layout/BackgroundPattern'
import CursorGlow from '@/components/layout/CursorGlow'
import LogoScrollScale from '@/components/layout/LogoScrollScale'
import Footer from '@/components/layout/Footer'
import FooterVisibility from '@/components/layout/FooterVisibility'
import { SITE_NAME, SITE_TAGLINE } from '@/constants/site'

export const metadata: Metadata = {
  title: {
    default: SITE_NAME,
    template: `%s — ${SITE_NAME}`,
  },
  description: `${SITE_NAME} — ${SITE_TAGLINE}. Nigerian-Irish performer, choreographer and teacher based in Europe.`,
  openGraph: {
    siteName: SITE_NAME,
    locale: 'en_IE',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col text-[#8B5F3C]" suppressHydrationWarning>
        <BackgroundPattern />
        <CursorGlow />
        <LogoScrollScale />
        <Navbar />
        <SideNav />
        <main className="flex-1">{children}</main>
        <FooterVisibility>
          <Footer />
        </FooterVisibility>
      </body>
    </html>
  )
}

import Link from 'next/link'
import Image from 'next/image'
import { getFooterSection } from '@/lib/sanity/queries'
import { urlFor } from '@/lib/sanity/image'
import { SITE_NAME } from '@/constants/site'
import Container from './Container'
import SectionBackdrop from './SectionBackdrop'
import ImageCredit from '@/components/ui/ImageCredit'

// ── Footer ───────────────────────────────────────────────────────────────────

export default async function Footer() {
  const footer        = await getFooterSection()
  const footerLogos   = footer?.partners ?? []
  const year          = new Date().getFullYear()

  return (
    // `min-h-screen` + `relative overflow-hidden` mirrors the home page's
    // own sticky sections (see app/page.tsx) so this reads as one more beat
    // of that same composition rather than a bolted-on strip: same backdrop
    // recipe (SectionBackdrop, same black as `contact`), same scale.
    <footer id="footer" className="site-footer relative isolate flex min-h-screen flex-col overflow-hidden text-[#F3F1EB]">
      <SectionBackdrop color="#000000" />

   
      {/* ── Middle: collaborator / funder logos — given real room to
          breathe instead of a cramped row, since this is the one place on
          the site they're shown. Fills all the height the top/bottom
          strips don't need, which is most of it. ─────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center gap-10 py-16">
        {footerLogos.length > 0 && (
          <>
            <p className="type-label text-[#A06B43]">
              Supported by
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-14 gap-y-10 px-6">
              {footerLogos.map((partner) => {
                const logoUrl = partner.logo
                  ? urlFor(partner.logo).height(96).auto('format').url()
                  : null

                const logoEl = logoUrl ? (
                  <div className="relative">
                    <Image
                      src={logoUrl}
                      alt={partner.name}
                      width={150}
                      height={48}
                      className="object-contain max-h-12 w-auto grayscale opacity-50 hover:grayscale-0 hover:opacity-90 transition-all duration-400"
                    />
                    <ImageCredit image={partner.logo} />
                  </div>
                ) : (
                    <span className="type-small text-[#F3F1EB]/70 transition-colors hover:text-[#A06B43]">
                    {partner.name}
                  </span>
                )

                return partner.url ? (
                  <a
                    key={partner._key}
                    href={partner.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={partner.name}
                    className="block"
                  >
                    {logoEl}
                  </a>
                ) : (
                  <div key={partner._key}>{logoEl}</div>
                )
              })}
            </div>
          </>
        )}
      </div>

      {/* ── Bottom: copyright + credit + privacy ────────── */}
      <Container className="border-t border-[#F3F1EB]/10 py-7">
        <div className="type-small flex flex-col items-center justify-between gap-3 text-center text-[#F3F1EB]/62 md:flex-row md:text-left">
          <p>© {year} {SITE_NAME}. All rights reserved.</p>
          <p>Brand Identity by Qusay Awad · Designed &amp; Developed by Lísis Araújo</p>
          <Link href="/privacy" className="font-medium text-[#F3F1EB]/72 transition-colors duration-200 hover:text-[#A06B43]">
            Privacy Policy
          </Link>
        </div>
      </Container>
    </footer>
  )
}

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Arrow from '@/components/ui/Arrow'
import { getAllProjects, getProjectBySlug } from '@/lib/sanity/queries'
import { portableTextToPlainText } from '@/lib/portableTextToPlainText'
import PortableText from '@/components/ui/PortableText'
import YoutubeEmbed from '@/components/features/projects/YoutubeEmbed'
import ProjectGalleryHero from '@/components/features/projects/ProjectGalleryHero'
import Container from '@/components/layout/Container'
import type { ProjectPerformanceDate } from '@/types/sanity'
import { SITE_EMAIL } from '@/constants/site'

interface Props {
  params: Promise<{ slug: string }>
}

function formatPerformanceDate({ startDate, endDate }: ProjectPerformanceDate) {
  const start = new Date(startDate).toLocaleDateString('en-IE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  if (!endDate) return start
  const end = new Date(endDate).toLocaleDateString('en-IE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  return `${start} – ${end}`
}

export async function generateStaticParams() {
  const projects = await getAllProjects()
  return projects.map((p) => ({ slug: p.slug.current }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = await getProjectBySlug(slug)
  if (!project) return {}
  return {
    title: project.title,
    description: portableTextToPlainText(project.description, 160),
  }
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params

  const project = await getProjectBySlug(slug)

  if (!project) notFound()

  return (
    <div className="detail-page min-h-screen bg-[#000000] text-[#F3F1EB]">
      <div className="chrome-menu-line z-navbar fixed left-6 -translate-y-1/2 md:left-10 lg:left-16">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F3F1EB] transition-colors duration-200 hover:text-[#A06B43]"
        >
          <Arrow direction="left" className="h-3.5 w-3.5" />
          Back
        </Link>
      </div>

      {/* Title and project details */}
      <Container className="project-detail-intro pt-20 md:pt-28">
        <header className="project-detail-header grid gap-8 pb-10 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-10 md:pb-14">
          <div className="min-w-0">
            <h1 className="type-display max-w-5xl text-[#F3F1EB]">
              {project.title}
            </h1>
            {project.featuredNote && (
              <blockquote className="relative mt-8 max-w-3xl py-1 md:mt-10">
                <span
                  aria-hidden="true"
                  className="absolute -left-1 -top-8 font-heading text-6xl leading-none text-[#A06B43]/75"
                >
                  “
                </span>
                <PortableText
                  value={project.featuredNote}
                  className="prose-on-dark type-body max-w-2xl text-lg font-normal italic text-[#A06B43] md:text-xl [&_p]:mb-0 [&_p]:leading-relaxed [&_a]:text-[#A06B43] [&_strong]:!font-normal [&_strong]:!text-[#A06B43] [&_blockquote]:!border-l-0 [&_blockquote]:!ml-0 [&_blockquote]:!pl-0"
                />
              </blockquote>
            )}
          </div>

          <aside className="space-y-6 md:pt-2">
            {project.performanceDates && project.performanceDates.length > 0 && (
              <section>
                <h2 className="type-label mb-4 text-[#F3F1EB]">
                  Performance Dates
                </h2>
                <ul className="divide-y divide-[#F3F1EB]/20">
                  {project.performanceDates.map((pd) => (
                    <li key={pd._key} className="py-3">
                      <span className="type-feature text-[#F3F1EB]">{pd.label}</span>
                      <time className="type-small mt-1 block whitespace-nowrap text-[#F3F1EB]/60 tabular-nums">
                        {formatPerformanceDate(pd)}
                      </time>
                      {(pd.venue || pd.city || pd.country) && (
                        <p className="type-small mt-1 text-[#F3F1EB]/70">
                          {[pd.venue, pd.city, pd.country].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <a
              href={`mailto:${SITE_EMAIL}?subject=${encodeURIComponent(`Enquiry about ${project.title}`)}`}
              className="type-label inline-flex items-center text-[#A06B43] transition-colors duration-200 hover:text-[#F3F1EB]"
            >
              Enquire about this work <Arrow className="ml-2 inline-block h-4 w-4 align-middle" />
            </a>
          </aside>
        </header>
      </Container>

      {/* Gallery follows the title and project details */}
      <ProjectGalleryHero
        title={project.title}
        coverImage={project.coverImage ?? null}
        images={project.images ?? []}
      />

      {/* Body */}
      <Container className="project-detail-content py-20 md:py-28">

        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1.55fr)_minmax(15rem,0.7fr)] lg:gap-20">
          {/* Main column */}
          <div className="lg:col-span-2 space-y-12">
            {/* Description */}
            <PortableText
              value={project.description}
              className="prose-on-dark type-body text-[#F3F1EB]/80 [&_a]:text-[#A06B43] [&_strong]:text-[#F3F1EB] [&_blockquote]:border-[#A06B43]"
            />

            {/* Video */}
            {project.videoUrl && (
              <section>
                <h2 className="type-label mb-6 text-[#F3F1EB]">
                  Video
                </h2>
                <YoutubeEmbed url={project.videoUrl} title={project.title} />
              </section>
            )}

          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-10">
            {/* Credits */}
            {project.credits && project.credits.length > 0 && (
              <section className="border-t border-[#F3F1EB]/20 pt-6">
                <h2 className="type-label mb-6 text-[#F3F1EB]">
                  Credits
                </h2>
                <dl className="space-y-3">
                  {project.credits.map((credit) => (
                    <div key={credit._key} className="flex flex-col gap-0.5">
                      <dt className="type-meta text-[#A06B43]/80">
                        {credit.role}
                      </dt>
                      <dd className="type-small text-[#F3F1EB]">{credit.name}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {/* Commissioned / produced by */}
            {project.commissionedBy && (
              <section className="border-t border-[#F3F1EB]/20 pt-6">
                <h2 className="type-label mb-6 text-[#F3F1EB]">
                  Commissioned / Produced By
                </h2>
                <PortableText
                  value={project.commissionedBy}
                  className="prose-on-dark type-small text-[#F3F1EB]/80 [&_a]:text-[#A06B43] [&_strong]:text-[#F3F1EB] [&_blockquote]:border-[#A06B43]"
                />
              </section>
            )}
          </aside>
        </div>
      </Container>

    </div>
  )
}

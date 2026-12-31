import Image from 'next/image'
import { urlFor } from '@/lib/sanity/image'
import PortableText from '@/components/ui/PortableText'
import ImageCredit from '@/components/ui/ImageCredit'
import YoutubeEmbed from '@/components/features/projects/YoutubeEmbed'
import type { IronuPost } from '@/types/sanity'

interface IronuPostContentProps {
  post: IronuPost
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function IronuPostContent({ post }: IronuPostContentProps) {
  const imageSrc = post.coverImage
    ? urlFor(post.coverImage).width(1400).height(700).fit('crop').auto('format').url()
    : null

  return (
    <article>
      {/* Cover image — full width, constrained height */}
      {imageSrc && (
        <div className="relative w-full aspect-[2/1] max-h-[60vh] overflow-hidden bg-[#000000] mb-14">
          <Image
            src={imageSrc}
            alt={post.title}
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
          <ImageCredit image={post.coverImage} />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#8B5F3C]/30" />
        </div>
      )}

      <div className={`mx-auto max-w-3xl px-6 md:px-0 ${imageSrc ? '' : 'pt-28'}`}>
        {/* Section label */}
        <p className="type-label mb-3 text-[#1C2433]">
          Ìrònú
        </p>

        {/* Date */}
        <p className="type-meta mb-6 text-[#1C2433]/55">
          {formatDate(post.date)}
        </p>

        {/* Title */}
        <h1 className="type-display mb-12 max-w-5xl text-[#1C2433]">
          {post.title}
        </h1>

        {/* Body */}
        {post.body && (
          <PortableText
            value={post.body}
            className="type-body text-[#1C2433] [&_a]:text-[#1C2433] [&_strong]:text-[#1C2433] [&_blockquote]:border-[#1C2433]"
          />
        )}

        {/* Video */}
        {post.videoUrl && (
          <div className="mt-14">
            <YoutubeEmbed url={post.videoUrl} title={post.title} />
          </div>
        )}
      </div>
    </article>
  )
}

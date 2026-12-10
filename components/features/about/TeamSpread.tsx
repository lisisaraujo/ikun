import Image from 'next/image'
import { urlFor } from '@/lib/sanity/image'
import type { TeamMember } from '@/types/sanity'

interface TeamSpreadProps {
  members: TeamMember[]
  fadeClassName?: string
}

// Team tab body: the collaborators as an editorial list with small halftone oval portraits.
export default function TeamSpread({ members, fadeClassName = '' }: TeamSpreadProps) {
  return (
    <div className={`team-spread-list ${fadeClassName}`}>
        {members.length === 0 ? (
          <p className="type-body text-[#F3F1EB]/70">Team profiles coming soon.</p>
        ) : (
          members.map((member) => (
            <article key={member._key} className="team-member">
              {member.photo && (
                <figure className="team-member-photo">
                  <Image
                    src={urlFor(member.photo).width(320).height(400).fit('crop').auto('format').url()}
                    alt={member.name}
                    fill
                    className="object-cover"
                    sizes="8rem"
                  />
                  <span className="artist-spread-halftone" aria-hidden="true" />
                </figure>
              )}
              <div className="min-w-0">
                <h4 className="type-heading text-[#F3F1EB]">{member.name}</h4>
                {member.role && <p className="type-meta mt-2 text-[#A06B43]">{member.role}</p>}
                {member.bio && <p className="artist-spread-text type-body mt-4 text-[#F3F1EB]/88">{member.bio}</p>}
                {member.photoCredit && <p className="type-meta mt-3 text-[#F3F1EB]/50">Photo © {member.photoCredit}</p>}
              </div>
            </article>
          ))
        )}
    </div>
  )
}

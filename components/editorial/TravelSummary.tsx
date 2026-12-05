'use client'

import { trackGetawaysBookingClick } from '@/lib/analytics'
import {
  REGION_LABELS,
  TRIP_TYPE_LABELS,
  VISIT_STATUS_LABELS,
  type JournalPost,
  type VisitStatus,
} from '@/lib/sanity'

function visitLabel(status?: VisitStatus) {
  if (!status) return null
  return VISIT_STATUS_LABELS[status]
}

const AFFILIATE_DISCLOSURE =
  'This article includes commercial referral links. We may earn a commission if you book through them, at no extra cost to you.'

export function TravelSummary({ post }: { post: JournalPost }) {
  const travel = post.travel
  const rows: Array<{ label: string; value: string }> = []

  const destination = travel?.destinationName || post.destination?.title
  if (destination) rows.push({ label: 'Destination', value: destination })

  if (travel?.region) {
    rows.push({ label: 'Region', value: REGION_LABELS[travel.region] || travel.region })
  }

  if (travel?.driveTimeFromNewcastle) {
    rows.push({ label: 'Drive from Newcastle', value: travel.driveTimeFromNewcastle })
  }

  if (post.tripType) {
    rows.push({ label: 'Trip type', value: TRIP_TYPE_LABELS[post.tripType] || post.tripType })
  }

  if (travel?.suitableFor) rows.push({ label: 'Best for', value: travel.suitableFor })
  if (travel?.recommendedDuration) {
    rows.push({ label: 'Recommended stay', value: travel.recommendedDuration })
  }
  if (travel?.indicativeBudget) {
    rows.push({ label: 'Indicative budget', value: travel.indicativeBudget })
  }

  const disclosure = post.visitDisclosure || visitLabel(post.visitStatus)
  const isAffiliate = Boolean(travel?.commercialReferral)
  const hasLinks = Boolean(travel?.officialWebsite || travel?.bookingUrl)

  if (!rows.length && !disclosure && !hasLinks) return null

  function trackClick(linkType: 'official_website' | 'booking') {
    trackGetawaysBookingClick({
      article_id: post._id,
      article_slug: post.slug,
      link_type: linkType,
      link_role: isAffiliate ? 'affiliate' : 'direct',
      commercial: isAffiliate,
      content_section: 'getaways',
    })
  }

  return (
    <aside className="mx-auto mb-10 max-w-3xl border border-[#251f18]/10 bg-white px-5 py-6 sm:px-7">
      {rows.length ? (
        <dl className="grid gap-4 sm:grid-cols-2">
          {rows.map((row) => (
            <div key={row.label}>
              <dt className="font-mono-main text-[10px] uppercase tracking-[0.2em] text-[#849bff]">
                {row.label}
              </dt>
              <dd className="mt-1 font-sans-main text-base text-[#251f18]">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {disclosure ? (
        <p className="mt-5 font-sans-main text-sm leading-relaxed text-[#251f18]/65">{disclosure}</p>
      ) : null}

      {isAffiliate ? (
        <p className="mt-5 font-sans-main text-sm leading-relaxed text-[#251f18]/65">{AFFILIATE_DISCLOSURE}</p>
      ) : null}

      {hasLinks ? (
        <div className="mt-5 flex flex-wrap gap-3">
          {travel?.officialWebsite ? (
            <a
              href={travel.officialWebsite}
              target="_blank"
              rel={isAffiliate ? 'sponsored noopener noreferrer' : 'noopener noreferrer'}
              onClick={() => trackClick('official_website')}
              className="rounded-full border border-[#251f18]/15 px-4 py-2 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18] transition-colors hover:border-[#849bff] hover:text-[#849bff]"
            >
              Visit the official website
            </a>
          ) : null}
          {travel?.bookingUrl ? (
            <a
              href={travel.bookingUrl}
              target="_blank"
              rel={isAffiliate ? 'sponsored noopener noreferrer' : 'noopener noreferrer'}
              onClick={() => trackClick('booking')}
              className="rounded-full bg-[#849bff] px-4 py-2 font-mono-main text-[10px] uppercase tracking-widest text-white transition-colors hover:bg-[#251f18]"
            >
              {travel.bookingLabel?.trim() || 'Explore the accommodation'}
            </a>
          ) : null}
        </div>
      ) : null}
    </aside>
  )
}

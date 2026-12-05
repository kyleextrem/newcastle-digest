import Image from 'next/image'
import Link from 'next/link'
import { formatEditorialDate, showUpdatedDate } from '@/lib/editorial-dates'
import { getawayCoverUrl } from '@/lib/getaways-media'
import { TRIP_TYPE_LABELS, urlFor, type JournalPost } from '@/lib/sanity'

function postHref(post: JournalPost): string {
  switch (post.section) {
    case 'getaways':
      return `/getaways/${post.slug}`
    case 'journal':
    case null:
    case undefined:
      return `/journal/${post.slug}`
    default: {
      const unreachable: never = post.section
      return unreachable
    }
  }
}

function postEyebrow(post: JournalPost): string | undefined {
  switch (post.section) {
    case 'getaways':
      return post.destination?.title
    case 'journal':
    case null:
    case undefined:
      return post.category?.title
    default: {
      const unreachable: never = post.section
      return unreachable
    }
  }
}

export function JournalCard({
  post,
  preferUpdatedDate = false,
}: {
  post: JournalPost
  preferUpdatedDate?: boolean
}) {
  const imageUrl =
    post.section === 'getaways'
      ? getawayCoverUrl(post, 800, 450)
      : post.coverImage
        ? urlFor(post.coverImage).width(800).height(450).fit('crop').url()
        : null
  const href = postHref(post)
  const eyebrow = postEyebrow(post)
  const showUpdated = preferUpdatedDate || post.isEvergreenGuide || post.contentKind === 'guide'
  const dateValue =
    showUpdated && showUpdatedDate(post.publishedAt, post.updatedAt)
      ? post.updatedAt
      : post.publishedAt
  const dateLabel =
    showUpdated && showUpdatedDate(post.publishedAt, post.updatedAt) && post.updatedAt
      ? `Updated ${formatEditorialDate(post.updatedAt)}`
      : post.publishedAt
        ? formatEditorialDate(post.publishedAt)
        : null
  const tripLabel = post.tripType ? TRIP_TYPE_LABELS[post.tripType] || post.tripType : null
  const driveTime = post.travel?.driveTimeFromNewcastle

  return (
    <article className="group flex h-full flex-col overflow-hidden border border-[#251f18]/08 bg-white">
      <Link href={href} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-[#f5f4f0]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={post.coverImage?.alt || post.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#f5f4f0]">
              <span className="font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/30">
                No image
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6 md:p-7">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
          {post.isPaidContent ? (
            <p className="font-mono-main text-[10px] uppercase tracking-[0.2em] text-[#251f18]/45">
              {post.paidContentLabel?.trim() || 'Sponsored'}
            </p>
          ) : null}
          {eyebrow ? (
            <p className="font-mono-main text-[10px] uppercase tracking-[0.2em] text-[#849bff]">
              {eyebrow}
            </p>
          ) : null}
        </div>

        <Link href={href}>
          <h3 className="font-sans-main text-xl font-black uppercase tracking-tighter leading-tight text-[#251f18] transition-colors group-hover:text-[#849bff] md:text-2xl">
            {post.title}
          </h3>
        </Link>

        {post.excerpt ? (
          <p className="mt-3 line-clamp-3 font-sans-main text-base font-normal leading-relaxed text-[#251f18]/60">
            {post.excerpt}
          </p>
        ) : null}

        {!post.isPaidContent && post.activeSponsorship ? (
          <p className="mt-3 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/40">
            Presented by {post.activeSponsorship.advertiserName}
          </p>
        ) : null}

        {(tripLabel || driveTime) && post.section === 'getaways' ? (
          <p className="mt-3 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/45">
            {[tripLabel, driveTime].filter(Boolean).join(' · ')}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between gap-4 pt-5">
          {dateValue && dateLabel ? (
            <time
              dateTime={dateValue}
              className="font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/40"
            >
              {dateLabel}
            </time>
          ) : (
            <span />
          )}
          <Link
            href={href}
            className="font-mono-main text-[10px] uppercase tracking-widest text-[#849bff] transition-opacity hover:opacity-70"
          >
            Read more →
          </Link>
        </div>
      </div>
    </article>
  )
}

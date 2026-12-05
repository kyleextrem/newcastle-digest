import Image from 'next/image'
import Link from 'next/link'
import { getawayCoverUrl } from '@/lib/getaways-media'
import { TRIP_TYPE_LABELS, type JournalPost } from '@/lib/sanity'

export function FeaturedGetawayEditorial({ post }: { post: JournalPost }) {
  const imageUrl = getawayCoverUrl(post, 1600, 1200)
  const tripLabel = post.tripType ? TRIP_TYPE_LABELS[post.tripType] || post.tripType : null
  const meta = [
    post.destination?.title || post.travel?.destinationName,
    tripLabel,
    post.travel?.driveTimeFromNewcastle || post.travel?.recommendedDuration,
  ].filter(Boolean)

  return (
    <section className="px-4 py-10 sm:px-6 md:px-8 md:py-14">
      <div className="container mx-auto max-w-6xl">
        <p className="mb-5 font-sans-main text-xs font-medium uppercase tracking-[0.14em] text-[#3c4fa8]">
          Featured getaway
        </p>
        <Link
          href={`/getaways/${post.slug}`}
          className="group grid items-stretch gap-0 overflow-hidden border border-[#251f18]/08 bg-white md:grid-cols-12"
        >
          <div className="relative aspect-[4/3] md:col-span-7 md:aspect-auto md:min-h-[520px]">
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt={post.coverImage?.alt || post.title}
                fill
                sizes="(max-width: 768px) 100vw, 58vw"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="h-full w-full bg-[#e8e4db]" />
            )}
          </div>
          <div className="flex flex-col justify-center px-6 py-10 sm:px-8 md:col-span-5 md:px-10 md:py-14 lg:px-12">
            {meta.length ? (
              <p className="font-sans-main text-sm text-[#3c4fa8]">
                {meta.join(' · ')}
              </p>
            ) : null}
            <h2 className="mt-4 font-sans-main text-3xl font-black uppercase tracking-tighter leading-[0.95] text-[#251f18] transition-colors group-hover:text-[#849bff] md:text-4xl lg:text-5xl">
              {post.title}
            </h2>
            {post.excerpt ? (
              <p className="mt-5 font-sans-main text-base leading-relaxed text-[#251f18]/65 md:text-lg">
                {post.excerpt}
              </p>
            ) : null}
            <span className="mt-8 font-sans-main text-sm font-semibold text-[#251f18] underline decoration-[#849bff] underline-offset-4">
              Read the getaway
            </span>
          </div>
        </Link>
      </div>
    </section>
  )
}

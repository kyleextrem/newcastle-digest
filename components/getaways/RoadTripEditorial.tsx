import Image from 'next/image'
import Link from 'next/link'
import { getawayCoverUrl } from '@/lib/getaways-media'
import { TRIP_TYPE_LABELS, type JournalPost } from '@/lib/sanity'

/** One editorial spread for a small Getaways library, so guides are not repeated below. */
export function RoadTripEditorial({ posts }: { posts: JournalPost[] }) {
  if (posts.length === 0) return null
  const [lead, ...rest] = posts

  return (
    <section id="hit-the-road" className="scroll-mt-24 px-4 py-12 sm:px-6 md:px-8 md:py-16">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-8 max-w-2xl">
          <p className="font-sans-main text-xs font-medium uppercase tracking-[0.14em] text-[#3c4fa8]">
            Hit the road
          </p>
          <h2 className="mt-2 font-serif-main text-4xl tracking-tight text-[#251f18] md:text-6xl">
            Weekends worth the drive.
          </h2>
          <p className="mt-3 font-sans-main text-base leading-relaxed text-[#251f18]/70 md:text-lg">
            Cellar doors, coastal mornings and a few nights away — written for people leaving from Newcastle.
          </p>
        </div>

        {posts.length === 2 ? (
          <div className="grid gap-5 md:grid-cols-2">
            {posts.map((post) => (
              <GuideFeature key={post._id} post={post} className="min-h-[460px] md:min-h-[560px]" />
            ))}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-12">
            <GuideFeature post={lead} className="md:col-span-7" />
            {rest.length > 0 ? (
              <div className="flex flex-col gap-5 md:col-span-5">
                {rest.map((post) => (
                  <GuideSide key={post._id} post={post} />
                ))}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  )
}

function metaLine(post: JournalPost) {
  const tripLabel = post.tripType ? TRIP_TYPE_LABELS[post.tripType] || post.tripType : null
  return [
    post.destination?.title || post.travel?.destinationName,
    tripLabel,
    post.travel?.driveTimeFromNewcastle,
  ]
    .filter(Boolean)
    .join(' · ')
}

function GuideFeature({ post, className }: { post: JournalPost; className?: string }) {
  const imageUrl = getawayCoverUrl(post, 1400, 1100)
  return (
    <Link href={`/getaways/${post.slug}`} className={`group relative min-h-[420px] overflow-hidden bg-[#18181e] md:min-h-[560px] ${className || ''}`}>
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={post.coverImage?.alt || post.title}
          fill
          sizes="(max-width: 768px) 100vw, 58vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-[#18181e] from-10% via-[#18181e]/55 via-42% to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
        {metaLine(post) ? (
          <p className="font-sans-main text-xs font-medium uppercase tracking-[0.12em] text-white">
            {metaLine(post)}
          </p>
        ) : null}
        <h3 className="mt-3 max-w-lg font-sans-main text-3xl font-black uppercase tracking-tighter leading-[0.95] text-white drop-shadow-sm md:text-4xl">
          {post.title}
        </h3>
        {post.excerpt ? (
          <p className="mt-4 max-w-md font-sans-main text-sm leading-relaxed text-white/75 md:text-base">
            {post.excerpt}
          </p>
        ) : null}
        <span className="mt-5 inline-block font-mono-main text-[10px] uppercase tracking-widest text-white">
          Read the getaway →
        </span>
      </div>
    </Link>
  )
}

function GuideSide({ post }: { post: JournalPost }) {
  const imageUrl = getawayCoverUrl(post, 800, 600)
  return (
    <Link href={`/getaways/${post.slug}`} className="group grid flex-1 grid-cols-[42%_1fr] overflow-hidden bg-white">
      <div className="relative min-h-[140px] bg-[#e8e4db]">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={post.coverImage?.alt || post.title}
            fill
            sizes="200px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : null}
      </div>
      <div className="flex flex-col justify-center px-4 py-4 sm:px-5">
        {metaLine(post) ? (
          <p className="font-mono-main text-[10px] uppercase tracking-[0.18em] text-[#849bff]">
            {metaLine(post)}
          </p>
        ) : null}
        <h3 className="mt-2 font-sans-main text-lg font-black uppercase tracking-tighter leading-tight text-[#251f18] transition-colors group-hover:text-[#849bff]">
          {post.title}
        </h3>
      </div>
    </Link>
  )
}

import Image from 'next/image'
import Link from 'next/link'
import { getawayCoverUrl } from '@/lib/getaways-media'
import type { JournalPost } from '@/lib/sanity'

export function WeekendItineraries({ posts }: { posts: JournalPost[] }) {
  if (posts.length === 0) return null

  return (
    <section className="px-4 py-16 sm:px-6 md:px-8 md:py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-10 max-w-2xl md:mb-14">
          <p className="font-mono-main text-[10px] uppercase tracking-[0.28em] text-[#849bff]">
            Itineraries
          </p>
          <h2 className="mt-3 font-sans-main text-4xl font-black uppercase tracking-tighter text-[#251f18] md:text-5xl">
            Structure the weekend
          </h2>
          <p className="mt-4 font-sans-main text-base leading-relaxed text-[#251f18]/60">
            Guides with a clear trip shape - what to do with a day, a weekend, or a few nights away.
          </p>
        </div>

        <div className="space-y-6 md:space-y-8">
          {posts.slice(0, 3).map((post, index) => {
            const imageUrl = getawayCoverUrl(post, 1200, 800)
            const reverse = index % 2 === 1

            return (
              <Link
                key={post._id}
                href={`/getaways/${post.slug}`}
                className={`group grid overflow-hidden border border-[#251f18]/08 bg-white md:grid-cols-2 ${
                  reverse ? 'md:[&>*:first-child]:order-2' : ''
                }`}
              >
                <div className="relative aspect-[16/11] bg-[#f5f4f0] md:aspect-auto md:min-h-[280px]">
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={post.coverImage?.alt || post.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  ) : null}
                </div>
                <div className="flex flex-col justify-center px-6 py-8 sm:px-8 md:px-10">
                  <p className="font-mono-main text-[10px] uppercase tracking-[0.25em] text-[#849bff]">
                    {[
                      post.travel?.recommendedDuration || 'Weekend plan',
                      post.destination?.title || post.travel?.destinationName,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  <h3 className="mt-3 font-sans-main text-2xl font-black uppercase tracking-tighter leading-tight text-[#251f18] transition-colors group-hover:text-[#849bff] md:text-3xl">
                    {post.title}
                  </h3>
                  {post.excerpt ? (
                    <p className="mt-4 font-sans-main text-base leading-relaxed text-[#251f18]/65">
                      {post.excerpt}
                    </p>
                  ) : null}
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

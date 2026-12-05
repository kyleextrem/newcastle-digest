import Image from 'next/image'
import Link from 'next/link'
import { getawayCoverUrl } from '@/lib/getaways-media'
import { TRIP_TYPE_LABELS, type JournalPost } from '@/lib/sanity'

export function UniqueStaysModule({ posts }: { posts: JournalPost[] }) {
  if (posts.length === 0) return null

  const [lead, ...rest] = posts

  return (
    <section className="bg-[#18181e] px-4 py-16 text-white sm:px-6 md:px-8 md:py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-10 md:mb-14 md:flex md:items-end md:justify-between md:gap-8">
          <div>
            <p className="font-mono-main text-[10px] uppercase tracking-[0.28em] text-[#849bff]">
              Places to stay
            </p>
            <h2 className="mt-3 font-sans-main text-4xl font-black uppercase tracking-tighter md:text-5xl">
              Unique stays
            </h2>
          </div>
          <p className="mt-4 max-w-md font-sans-main text-base leading-relaxed text-white/60 md:mt-0">
            Cabins, cottages and overnight stays worth leaving town for.
          </p>
        </div>

        <div
          className={`grid gap-6 lg:gap-8 ${
            rest.length > 0 ? 'lg:grid-cols-12' : 'lg:grid-cols-1'
          }`}
        >
          <Link
            href={`/getaways/${lead.slug}`}
            className={`group relative overflow-hidden ${rest.length > 0 ? 'lg:col-span-7' : ''}`}
          >
            <div className="relative aspect-[16/11] bg-[#2a2520]">
              {getawayCoverUrl(lead, 1400, 960) ? (
                <Image
                  src={getawayCoverUrl(lead, 1400, 960)!}
                  alt={lead.coverImage?.alt || lead.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-[#18181e] via-transparent to-transparent" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
              <p className="font-mono-main text-[10px] uppercase tracking-widest text-[#849bff]">
                {TRIP_TYPE_LABELS[lead.tripType || ''] || 'Unique stay'}
              </p>
              <h3 className="mt-2 font-sans-main text-2xl font-black uppercase tracking-tighter md:text-3xl">
                {lead.title}
              </h3>
            </div>
          </Link>

          {rest.length > 0 ? (
          <div className="flex flex-col gap-6 lg:col-span-5">
            {rest.slice(0, 3).map((post) => {
              const imageUrl = getawayCoverUrl(post, 400, 320)
              return (
                <Link
                  key={post._id}
                  href={`/getaways/${post.slug}`}
                  className="group grid grid-cols-[100px_minmax(0,1fr)] gap-4 border-b border-white/10 pb-6 last:border-0 last:pb-0 sm:grid-cols-[120px_minmax(0,1fr)]"
                >
                  <div className="relative aspect-[5/4] overflow-hidden bg-[#2a2520]">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={post.coverImage?.alt || post.title}
                        fill
                        sizes="120px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : null}
                  </div>
                  <div className="self-center">
                    <h3 className="font-sans-main text-lg font-black uppercase tracking-tighter leading-tight transition-colors group-hover:text-[#849bff]">
                      {post.title}
                    </h3>
                    {post.travel?.indicativeBudget || post.travel?.driveTimeFromNewcastle ? (
                      <p className="mt-2 font-mono-main text-[10px] uppercase tracking-widest text-white/45">
                        {[post.travel?.driveTimeFromNewcastle, post.travel?.indicativeBudget]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    ) : null}
                  </div>
                </Link>
              )
            })}
          </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

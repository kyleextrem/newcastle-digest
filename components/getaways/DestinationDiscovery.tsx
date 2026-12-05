'use client'

import Image from 'next/image'
import Link from 'next/link'
import { trackGetawaysDestinationClick } from '@/lib/analytics'
import type { DestinationCard } from '@/lib/getaways-discovery'
import { getawayImageUrl } from '@/lib/getaways-media'

export function DestinationDiscovery({
  destinations,
  fixtureCovers,
}: {
  destinations: DestinationCard[]
  fixtureCovers?: Record<string, string>
}) {
  if (destinations.length === 0) return null

  return (
    <section className="px-4 py-16 sm:px-6 md:px-8 md:py-24">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col gap-3 md:mb-14 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono-main text-[10px] uppercase tracking-[0.28em] text-[#849bff]">
              Destinations
            </p>
            <h2 className="mt-3 font-sans-main text-4xl font-black uppercase tracking-tighter text-[#251f18] md:text-5xl">
              Where next?
            </h2>
          </div>
          <p className="max-w-sm font-sans-main text-base leading-relaxed text-[#251f18]/60">
            Regions Newcastle locals keep going back to.
          </p>
        </div>

        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
          {destinations.map((destination, index) => {
            const imageUrl =
              getawayImageUrl(destination.coverImage, 900, 1200) ||
              destination.coverFallbackUrl ||
              fixtureCovers?.[destination.slug] ||
              null
            const tall = index % 3 === 1

            return (
              <Link
                key={destination.id}
                href={destination.href}
                onClick={() =>
                  trackGetawaysDestinationClick({
                    destination_slug: destination.slug,
                    destination_title: destination.title,
                    placement: 'destination_discovery',
                  })
                }
                className={`group relative min-w-[78vw] snap-center overflow-hidden bg-[#18181e] sm:min-w-[320px] md:min-w-0 ${
                  tall ? 'md:mt-10' : ''
                }`}
              >
                <div className={`relative ${tall ? 'aspect-[3/4]' : 'aspect-[4/5]'}`}>
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={destination.title}
                      fill
                      sizes="(max-width: 768px) 80vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="h-full w-full bg-[#2a2520]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#18181e] via-[#18181e]/35 to-transparent" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                  <h3 className="font-sans-main text-2xl font-black uppercase tracking-tighter text-white md:text-3xl">
                    {destination.title}
                  </h3>
                  {destination.driveLabel ? (
                    <p className="mt-2 font-mono-main text-[10px] uppercase tracking-widest text-white/65">
                      {destination.driveLabel}
                    </p>
                  ) : null}
                  {destination.description ? (
                    <p className="mt-3 line-clamp-2 font-sans-main text-sm leading-relaxed text-white/75">
                      {destination.description}
                    </p>
                  ) : null}
                  <p className="mt-4 font-mono-main text-[10px] uppercase tracking-widest text-[#849bff]">
                    {destination.postCount}{' '}
                    {destination.postCount === 1 ? 'guide' : 'guides'} →
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

'use client'

import Image from 'next/image'
import Link from 'next/link'
import {
  trackGetawaysFlightDestinationClick,
  trackGetawaysTransportModeSelect,
} from '@/lib/analytics'
import {
  FLIGHTS_PAGE_PATH,
  FLY_AWAY_COPY,
  FLY_AWAY_HEADING,
  flightServiceLabel,
  type FlightDestinationView,
} from '@/lib/getaways-flights'
import { getawayImageUrl } from '@/lib/getaways-media'

export function FlyAwaySection({ destinations }: { destinations: FlightDestinationView[] }) {
  const withPhotography = destinations.filter(
    (destination) => getawayImageUrl(destination.image, 1600, 1200) || destination.coverFallbackUrl,
  )
  const featured = withPhotography.filter((destination) => destination.featured)
  const pool = featured.length > 0 ? featured : withPhotography
  const cards = [...pool]
    .sort((left, right) => serviceRank(left.serviceType) - serviceRank(right.serviceType))
    .slice(0, 6)
  if (cards.length === 0) return null

  const [lead, ...rest] = cards

  return (
    <section id="fly-away" className="scroll-mt-24 bg-[#18181e] px-4 py-12 text-white sm:px-6 md:px-8 md:py-16">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-10 max-w-2xl md:mb-14">
          <p className="font-sans-main text-xs font-medium uppercase tracking-[0.14em] text-[#c5d0ff]">
            Fly away
          </p>
          <h2 className="mt-3 font-serif-main text-4xl tracking-tight md:text-6xl">{FLY_AWAY_HEADING}</h2>
          <p className="mt-4 font-sans-main text-base leading-relaxed text-white/70 md:text-lg">
            {FLY_AWAY_COPY}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-12 md:gap-5">
          <FlightPhoto destination={lead} placement="fly_away_lead" className="min-h-[360px] md:col-span-7 md:min-h-[520px]" />
          <div className="grid gap-4 md:col-span-5">
            {rest.slice(0, 2).map((destination) => (
              <FlightPhoto
                key={destination.id}
                destination={destination}
                placement="fly_away_side"
                className="min-h-[220px] md:min-h-[308px]"
                compact
              />
            ))}
          </div>
        </div>

        {rest.length > 2 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rest.slice(2, 5).map((destination) => (
              <FlightPhoto
                key={destination.id}
                destination={destination}
                placement="fly_away_chip"
                className="min-h-[240px]"
                compact
              />
            ))}
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            href={FLIGHTS_PAGE_PATH}
            onClick={() =>
              trackGetawaysTransportModeSelect({
                transport_mode: 'fly',
                placement: 'fly_away_section',
              })
            }
            className="inline-flex items-center justify-center border border-white bg-white px-6 py-3 font-sans-main text-sm font-semibold text-[#18181e] transition-colors hover:bg-transparent hover:text-white"
          >
            Explore all flight destinations
          </Link>
          <p className="max-w-md font-sans-main text-sm leading-relaxed text-white/50">
            Confirm current schedules with the airline. Newcastle Digest is not affiliated with
            Newcastle Airport or any airline.
          </p>
        </div>
      </div>
    </section>
  )
}

function serviceRank(serviceType: FlightDestinationView['serviceType']) {
  switch (serviceType) {
    case 'non-stop':
      return 0
    case 'via-stop':
      return 1
    case 'connecting':
      return 2
    default: {
      const unreachable: never = serviceType
      return unreachable
    }
  }
}

function FlightPhoto({
  destination,
  placement,
  className,
  compact = false,
}: {
  destination: FlightDestinationView
  placement: string
  className?: string
  compact?: boolean
}) {
  const imageUrl = getawayImageUrl(destination.image, 1600, 1200) || destination.coverFallbackUrl
  const service =
    destination.serviceType === 'via-stop' && destination.viaAirportName
      ? `Via ${destination.viaAirportName}`
      : flightServiceLabel(destination.serviceType)
  const durationLabel =
    destination.serviceType === 'via-stop'
      ? destination.flightDurationLabel.replace(/\s*\(via [^)]+\)/i, '')
      : destination.flightDurationLabel

  return (
    <Link
      href={`${FLIGHTS_PAGE_PATH}#${destination.slug}`}
      onClick={() =>
        trackGetawaysFlightDestinationClick({
          destination_slug: destination.slug,
          destination_iata: destination.iata,
          placement,
        })
      }
      className={`group relative block overflow-hidden bg-[#2a2520] ring-1 ring-transparent transition-shadow hover:ring-[#849bff] focus-visible:ring-2 focus-visible:ring-[#849bff] ${className || ''}`}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={destination.title}
          fill
          sizes={compact ? '(max-width: 768px) 100vw, 40vw' : '(max-width: 768px) 100vw, 58vw'}
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-[#18181e] via-[#18181e]/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
        <p className="font-sans-main text-xs font-medium uppercase tracking-[0.12em] text-white">
          {service}
          {destination.seasonal ? ' · Seasonal' : ''}
        </p>
        <h3
          className={`mt-2 font-sans-main font-black uppercase tracking-tighter leading-none ${
            compact ? 'text-2xl md:text-3xl' : 'text-4xl md:text-6xl'
          }`}
        >
          {destination.title}
        </h3>
        <p className="mt-2 font-sans-main text-sm text-white">{durationLabel}</p>
      </div>
    </Link>
  )
}

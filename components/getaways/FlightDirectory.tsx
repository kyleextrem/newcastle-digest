'use client'

import Link from 'next/link'
import {
  trackGetawaysFlightBookingClick,
  trackGetawaysFlightDestinationClick,
} from '@/lib/analytics'
import type { FlightDestinationView } from '@/lib/getaways-flights'
import { NTL_OFFICIAL_DESTINATIONS_URL, flightServiceLabel } from '@/lib/getaways-flights'

export function FlightDirectory({
  domestic,
  international,
}: {
  domestic: FlightDestinationView[]
  international: FlightDestinationView[]
}) {
  return (
    <div className="px-4 py-12 sm:px-6 md:px-8 md:py-16">
      <div className="container mx-auto max-w-6xl space-y-16">
        <DestinationGroup
          title="International"
          description="Active international services from Newcastle Airport."
          destinations={international}
        />
        <DestinationGroup
          title="Domestic"
          description="Active Australian destinations reachable from NTL."
          destinations={domestic}
        />
      </div>
    </div>
  )
}

function DestinationGroup({
  title,
  description,
  destinations,
}: {
  title: string
  description: string
  destinations: FlightDestinationView[]
}) {
  if (destinations.length === 0) return null

  return (
    <section>
      <div className="mb-8 max-w-2xl">
        <p className="font-mono-main text-[10px] uppercase tracking-[0.28em] text-[#849bff]">
          {title}
        </p>
        <h2 className="mt-3 font-sans-main text-3xl font-black uppercase tracking-tighter text-[#251f18] md:text-4xl">
          {title} destinations
        </h2>
        <p className="mt-3 font-sans-main text-base leading-relaxed text-[#251f18]/60">
          {description}
        </p>
      </div>

      <div className="space-y-4">
        {destinations.map((destination) => (
          <article
            key={destination.id}
            id={destination.slug}
            className="scroll-mt-28 border border-[#251f18]/08 bg-white px-5 py-6 sm:px-7 md:px-8"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#849bff]">
                  {destination.iata} · {flightServiceLabel(destination.serviceType)}
                  {destination.seasonal ? ' · Seasonal' : ''}
                </p>
                <h3 className="mt-2 font-sans-main text-2xl font-black uppercase tracking-tighter text-[#251f18] md:text-3xl">
                  {destination.title}
                </h3>
                <p className="mt-3 font-sans-main text-base leading-relaxed text-[#251f18]/65">
                  {destination.shortDescription}
                </p>
                <p className="mt-4 font-mono-main text-[10px] uppercase tracking-widest text-[#251f18]/45">
                  {[
                    destination.flightDurationLabel,
                    destination.viaAirportName ? `Via ${destination.viaAirportName}` : null,
                    destination.airlines.join(', '),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {destination.seasonalNote ? (
                  <p className="mt-3 font-sans-main text-sm leading-relaxed text-[#251f18]/55">
                    {destination.seasonalNote}
                  </p>
                ) : null}
              </div>

              <div className="flex shrink-0 flex-col gap-3 md:items-end">
                {destination.relatedGuideHref ? (
                  <Link
                    href={destination.relatedGuideHref}
                    onClick={() =>
                      trackGetawaysFlightDestinationClick({
                        destination_slug: destination.slug,
                        destination_iata: destination.iata,
                        placement: 'flights_directory_guide',
                      })
                    }
                    className="font-mono-main text-[10px] uppercase tracking-widest text-[#849bff]"
                  >
                    Read destination guide →
                  </Link>
                ) : null}
                <a
                  href={destination.officialSourceUrl || NTL_OFFICIAL_DESTINATIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackGetawaysFlightDestinationClick({
                      destination_slug: destination.slug,
                      destination_iata: destination.iata,
                      placement: 'flights_directory_official',
                    })
                  }
                  className="font-mono-main text-[10px] uppercase tracking-widest text-[#251f18] underline underline-offset-4"
                >
                  Official destination info
                </a>
                {destination.bookingUrl ? (
                  <a
                    href={destination.bookingUrl}
                    target="_blank"
                    rel={
                      destination.commercialReferral
                        ? 'sponsored noopener noreferrer'
                        : 'noopener noreferrer'
                    }
                    onClick={() =>
                      trackGetawaysFlightBookingClick({
                        destination_slug: destination.slug,
                        destination_iata: destination.iata,
                        commercial: Boolean(destination.commercialReferral),
                      })
                    }
                    className="font-mono-main text-[10px] uppercase tracking-widest text-[#849bff]"
                  >
                    {destination.bookingLabel || 'Explore booking options'} →
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

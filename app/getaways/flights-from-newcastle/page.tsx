import type { Metadata } from 'next'
import Link from 'next/link'
import {
  FLIGHTS_PAGE_PATH,
  FLIGHTS_SEO_DESCRIPTION,
  FLIGHTS_SEO_TITLE,
  NTL_FLIGHT_DATA_VERIFIED_AT,
  NTL_OFFICIAL_DESTINATIONS_URL,
  flightsLandingJsonLd,
  formatFlightVerifiedDate,
  resolveFlightDestinations,
} from '@/lib/getaways-flights'
import { getFlightDestinationsFromSanity, getGetaways } from '@/lib/sanity'
import { OPEN_GRAPH_WEBSITE, SITE_NAME, SITE_URL } from '@/lib/site'
import { FlightDirectory } from '@/components/getaways/FlightDirectory'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: FLIGHTS_SEO_TITLE },
    description: FLIGHTS_SEO_DESCRIPTION,
    alternates: { canonical: FLIGHTS_PAGE_PATH },
    robots: { index: true, follow: true },
    openGraph: {
      ...OPEN_GRAPH_WEBSITE,
      title: FLIGHTS_SEO_TITLE,
      description: FLIGHTS_SEO_DESCRIPTION,
      url: `${SITE_URL}${FLIGHTS_PAGE_PATH}`,
      siteName: SITE_NAME,
    },
    twitter: {
      title: FLIGHTS_SEO_TITLE,
      description: FLIGHTS_SEO_DESCRIPTION,
    },
  }
}

export default async function FlightsFromNewcastlePage() {
  const [sanityFlights, getaways] = await Promise.all([
    getFlightDestinationsFromSanity(),
    getGetaways(),
  ])
  const destinations = resolveFlightDestinations({
    sanityDestinations: sanityFlights,
    posts: getaways,
  })
  const domestic = destinations.filter((destination) => destination.scope === 'domestic')
  const international = destinations.filter((destination) => destination.scope === 'international')
  const schemas = flightsLandingJsonLd({
    title: FLIGHTS_SEO_TITLE,
    description: FLIGHTS_SEO_DESCRIPTION,
    destinations,
    dateModified: NTL_FLIGHT_DATA_VERIFIED_AT,
  })

  return (
    <div className="bg-[#faf9f6]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.breadcrumb) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas.collection) }}
      />

      <section className="border-b border-[#251f18]/08 px-4 py-14 sm:px-6 md:px-8 md:py-20">
        <div className="container mx-auto max-w-6xl">
          <nav className="mb-8 font-mono-main text-[10px] uppercase tracking-[0.22em] text-[#251f18]/45">
            <Link href="/" className="hover:text-[#849bff]">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/getaways" className="hover:text-[#849bff]">
              Getaways
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[#849bff]">Flights</span>
          </nav>

          <p className="font-mono-main text-[10px] uppercase tracking-[0.28em] text-[#849bff]">
            Newcastle Airport · NTL
          </p>
          <h1 className="mt-4 max-w-4xl font-sans-main text-4xl font-black uppercase tracking-tighter leading-[0.95] text-[#251f18] md:text-6xl lg:text-7xl">
            Where Can You Fly From Newcastle Airport?
          </h1>
          <p className="mt-6 max-w-2xl font-sans-main text-lg leading-relaxed text-[#251f18]/65 md:text-xl">
            A crawlable directory of active domestic and international destinations from Newcastle
            Airport - including non-stop services and via-stop routes such as Singapore via Bali.
          </p>
          <p className="mt-5 max-w-2xl font-sans-main text-sm leading-relaxed text-[#251f18]/55">
            Last verified {formatFlightVerifiedDate(NTL_FLIGHT_DATA_VERIFIED_AT)}. Schedules change
            - always confirm current flights with airlines or{' '}
            <a
              href={NTL_OFFICIAL_DESTINATIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-[#849bff]"
            >
              Newcastle Airport
            </a>
            . Newcastle Digest is not affiliated with Newcastle Airport or any airline.
          </p>
        </div>
      </section>

      <FlightDirectory domestic={domestic} international={international} />

      <section className="border-t border-[#251f18]/08 px-4 py-14 sm:px-6 md:px-8">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="max-w-xl font-sans-main text-base leading-relaxed text-[#251f18]/65">
              Looking for weekends by road or things to do closer to home? Return to Getaways for
              Stay local and Road trip discovery.
            </p>
            <Link
              href="/getaways"
              className="shrink-0 font-mono-main text-[10px] uppercase tracking-widest text-[#849bff]"
            >
              Back to Getaways →
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

import {
  NTL_FLIGHT_DATA_VERIFIED_AT,
  NTL_OFFICIAL_DESTINATIONS_URL,
  VERIFIED_NTL_FLIGHT_DESTINATIONS,
  activeFlightDestinations,
  featuredFlightDestinations,
  flightServiceLabel,
  type FlightScope,
  type FlightServiceType,
  type VerifiedFlightDestination,
} from '@/lib/ntl-flight-destinations'
import type { EscapeCategoryId } from '@/lib/getaways-discovery'
import type { GetawayDestination, JournalPost, SanityImage } from '@/lib/sanity'
import { SITE_NAME, SITE_URL } from '@/lib/site'

export const FLIGHTS_PAGE_PATH = '/getaways/flights-from-newcastle'

export const FLIGHTS_SEO_TITLE =
  'Where Can You Fly From Newcastle Airport? | Newcastle Digest Getaways'

export const FLIGHTS_SEO_DESCRIPTION =
  'Explore active domestic and international destinations from Newcastle Airport (NTL), including non-stop and via-stop services, approximate flight times and airline partners.'

export const FLY_AWAY_HEADING = 'A little further afield.'

export const FLY_AWAY_COPY =
  'Skip Sydney. Start your holiday here. Discover where Newcastle Airport can take you.'

export const FLIGHT_DURATION_OPTIONS = [
  { value: 90, label: 'Under 1.5 hours' },
  { value: 180, label: 'Under 3 hours' },
  { value: 360, label: 'Under 6 hours' },
  { value: 999, label: 'Any duration' },
] as const

export type FlightDurationFilter = (typeof FLIGHT_DURATION_OPTIONS)[number]['value']

export type FlightDestinationView = {
  id: string
  title: string
  slug: string
  iata: string
  departureAirport: string
  flightMinutes: number
  flightDurationLabel: string
  serviceType: FlightServiceType
  viaAirportIata?: string
  viaAirportName?: string
  scope: FlightScope
  airlines: string[]
  seasonal: boolean
  seasonalNote?: string
  routeStatus: 'active' | 'upcoming' | 'suspended' | 'discontinued'
  officialSourceUrl: string
  verifiedAt: string
  shortDescription: string
  featured: boolean
  escapeCategories: EscapeCategoryId[]
  image?: SanityImage
  coverFallbackUrl?: string
  relatedGuideHref?: string
  relatedGuideTitle?: string
  bookingUrl?: string
  bookingLabel?: string
  commercialReferral?: boolean
  officialWebsite?: string
}

export type FlightFinderFilters = {
  maxFlightMinutes: FlightDurationFilter
  scope: FlightScope | 'any'
  nonStopOnly: boolean
  category: EscapeCategoryId | 'any'
}

export function toFlightDestinationView(
  destination: VerifiedFlightDestination,
): FlightDestinationView {
  return {
    id: destination.id,
    title: destination.title,
    slug: destination.slug,
    iata: destination.iata,
    departureAirport: destination.departureAirport,
    flightMinutes: destination.flightMinutes,
    flightDurationLabel: destination.flightDurationLabel,
    serviceType: destination.serviceType,
    viaAirportIata: destination.viaAirportIata,
    viaAirportName: destination.viaAirportName,
    scope: destination.scope,
    airlines: destination.airlines,
    seasonal: destination.seasonal,
    seasonalNote: destination.seasonalNote,
    routeStatus: destination.routeStatus,
    officialSourceUrl: destination.officialSourceUrl,
    verifiedAt: destination.verifiedAt,
    shortDescription: destination.shortDescription,
    featured: destination.featured,
    escapeCategories: (destination.escapeCategories || []) as EscapeCategoryId[],
    coverFallbackUrl: destination.coverImagePath,
  }
}

export function sanityFlightToView(
  destination: GetawayDestination,
): FlightDestinationView | null {
  if (destination.routeStatus && destination.routeStatus !== 'active') return null
  if (!destination.destinationAirportIata || !destination.flightMinutes) return null
  if (!destination.flightServiceType || !destination.flightScope) return null

  return {
    id: destination._id,
    title: destination.title,
    slug: destination.slug,
    iata: destination.destinationAirportIata,
    departureAirport: destination.departureAirport || 'NTL',
    flightMinutes: destination.flightMinutes,
    flightDurationLabel:
      destination.flightDurationLabel || `About ${Math.round(destination.flightMinutes / 60)} hours`,
    serviceType: destination.flightServiceType,
    viaAirportIata: destination.viaAirportIata,
    viaAirportName: destination.viaAirportName,
    scope: destination.flightScope,
    airlines: destination.airlines || [],
    seasonal: Boolean(destination.seasonal),
    seasonalNote: destination.seasonalNote,
    routeStatus: destination.routeStatus || 'active',
    officialSourceUrl: destination.officialSourceUrl || NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: destination.flightVerifiedAt || NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription: destination.shortDescription || destination.description || '',
    featured: Boolean(destination.featuredFlight),
    escapeCategories: [],
    image: destination.image,
    bookingUrl: destination.bookingUrl,
    bookingLabel: destination.bookingLabel,
    commercialReferral: destination.commercialReferral,
    officialWebsite: destination.officialWebsite,
  }
}

/** Prefer active Sanity flight destinations; fall back to verified catalogue. */
export function resolveFlightDestinations(input: {
  sanityDestinations: GetawayDestination[]
  posts?: JournalPost[]
}): FlightDestinationView[] {
  const fromSanity = input.sanityDestinations
    .map(sanityFlightToView)
    .filter((value): value is FlightDestinationView => Boolean(value))

  const base =
    fromSanity.length > 0
      ? fromSanity
      : activeFlightDestinations().map(toFlightDestinationView)

  const posts = input.posts || []
  return base.map((destination) => {
    const guide = posts.find((post) => {
      const haystack = `${post.title} ${post.travel?.destinationName || ''} ${
        post.destination?.title || ''
      } ${post.destination?.slug || ''}`.toLowerCase()
      return (
        haystack.includes(destination.title.toLowerCase()) ||
        haystack.includes(destination.slug.replace(/-/g, ' '))
      )
    })
    if (!guide) return destination
    return {
      ...destination,
      relatedGuideHref: `/getaways/${guide.slug}`,
      relatedGuideTitle: guide.title,
      image: destination.image || guide.coverImage,
    }
  })
}

export function filterFlightDestinations(
  destinations: FlightDestinationView[],
  filters: FlightFinderFilters,
): FlightDestinationView[] {
  return destinations.filter((destination) => {
    if (destination.routeStatus !== 'active') return false
    if (filters.maxFlightMinutes < 999 && destination.flightMinutes > filters.maxFlightMinutes) {
      return false
    }
    if (filters.scope !== 'any' && destination.scope !== filters.scope) return false
    if (filters.nonStopOnly && destination.serviceType !== 'non-stop') return false
    if (
      filters.category !== 'any' &&
      !destination.escapeCategories.includes(filters.category)
    ) {
      return false
    }
    return true
  })
}

export function flightsLandingJsonLd(input: {
  title: string
  description: string
  destinations: FlightDestinationView[]
  dateModified: string
}) {
  const pageUrl = `${SITE_URL}${FLIGHTS_PAGE_PATH}`
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Getaways', item: `${SITE_URL}/getaways` },
      { '@type': 'ListItem', position: 3, name: 'Flights from Newcastle', item: pageUrl },
    ],
  }

  const collection = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: input.title,
    description: input.description,
    url: pageUrl,
    dateModified: input.dateModified,
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
    },
    about: {
      '@type': 'Airport',
      name: 'Newcastle Airport',
      iataCode: 'NTL',
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: input.destinations.map((destination, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: `${destination.title} (${destination.iata})`,
        description: destination.shortDescription,
        url: `${pageUrl}#${destination.slug}`,
      })),
    },
  }

  return { breadcrumb, collection }
}

export function formatFlightVerifiedDate(value: string) {
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export {
  NTL_FLIGHT_DATA_VERIFIED_AT,
  NTL_OFFICIAL_DESTINATIONS_URL,
  VERIFIED_NTL_FLIGHT_DESTINATIONS,
  featuredFlightDestinations,
  flightServiceLabel,
  type FlightScope,
  type FlightServiceType,
}

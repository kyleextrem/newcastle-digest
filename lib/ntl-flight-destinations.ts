/**
 * Verified Newcastle Airport (NTL) flight destinations.
 *
 * Primary source: https://www.newcastleairport.com.au/flights/our-destinations
 * Cross-checked durations/airlines with FlightConnections (updated Dec 2026).
 *
 * Do not invent prices, schedules or affiliate booking URLs.
 * Cairns is recorded as suspended and excluded from active catalogues.
 */

export const NTL_OFFICIAL_DESTINATIONS_URL =
  'https://www.newcastleairport.com.au/flights/our-destinations'

export const NTL_FLIGHT_DATA_VERIFIED_AT = '2026-12-05'

export type FlightServiceType = 'non-stop' | 'via-stop' | 'connecting'
export type FlightRouteStatus = 'active' | 'upcoming' | 'suspended' | 'discontinued'
export type FlightScope = 'domestic' | 'international'

export type FlightEscapeCategory =
  | 'weekend-escapes'
  | 'unique-stays'
  | 'day-trips'
  | 'food-wine'
  | 'outdoor'
  | 'family'

export type VerifiedFlightDestination = {
  id: string
  title: string
  slug: string
  iata: string
  departureAirport: 'NTL'
  flightMinutes: number
  flightDurationLabel: string
  serviceType: FlightServiceType
  viaAirportIata?: string
  viaAirportName?: string
  scope: FlightScope
  airlines: string[]
  seasonal: boolean
  seasonalNote?: string
  routeStatus: FlightRouteStatus
  officialSourceUrl: string
  verifiedAt: string
  shortDescription: string
  featured: boolean
  /** Escape categories this destination fits for Finder filters. */
  escapeCategories?: FlightEscapeCategory[]
  /** Local, licensed photograph. See docs/getaways-visual-review for sources. */
  coverImagePath?: string
}

export const VERIFIED_NTL_FLIGHT_DESTINATIONS: VerifiedFlightDestination[] = [
  {
    id: 'ntl-bali',
    title: 'Bali',
    slug: 'bali',
    iata: 'DPS',
    departureAirport: 'NTL',
    flightMinutes: 360,
    flightDurationLabel: 'About 6 hours',
    serviceType: 'non-stop',
    scope: 'international',
    airlines: ['Jetstar'],
    seasonal: false,
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription:
      'Non-stop Jetstar flights from Newcastle to Denpasar — start the holiday without a Sydney transfer.',
    featured: true,
    escapeCategories: ['weekend-escapes', 'unique-stays'],
    coverImagePath: '/getaways/destinations/bali.jpg',
  },
  {
    id: 'ntl-singapore',
    title: 'Singapore',
    slug: 'singapore',
    iata: 'SIN',
    departureAirport: 'NTL',
    flightMinutes: 660,
    flightDurationLabel: 'About 11 hours (via Bali)',
    serviceType: 'via-stop',
    viaAirportIata: 'DPS',
    viaAirportName: 'Bali',
    scope: 'international',
    airlines: ['Jetstar'],
    seasonal: false,
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription:
      'Jetstar service from Newcastle to Singapore with a same-aircraft stop in Bali — not a non-stop flight.',
    featured: true,
    escapeCategories: ['weekend-escapes', 'food-wine'],
    coverImagePath: '/getaways/destinations/singapore.jpg',
  },
  {
    id: 'ntl-perth',
    title: 'Perth',
    slug: 'perth',
    iata: 'PER',
    departureAirport: 'NTL',
    flightMinutes: 300,
    flightDurationLabel: 'About 5 hours',
    serviceType: 'non-stop',
    scope: 'domestic',
    airlines: ['QantasLink'],
    seasonal: false,
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription:
      'West Coast weekends without the Sydney detour — QantasLink non-stop from Newcastle.',
    featured: true,
    escapeCategories: ['weekend-escapes'],
    coverImagePath: '/getaways/destinations/perth.jpg',
  },
  {
    id: 'ntl-melbourne',
    title: 'Melbourne',
    slug: 'melbourne',
    iata: 'MEL',
    departureAirport: 'NTL',
    flightMinutes: 90,
    flightDurationLabel: 'About 90 minutes',
    serviceType: 'non-stop',
    scope: 'domestic',
    airlines: ['Jetstar', 'QantasLink', 'Virgin Australia'],
    seasonal: false,
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription:
      'A short hop south for galleries, long lunches and a change of pace.',
    featured: true,
    escapeCategories: ['weekend-escapes', 'food-wine'],
    coverImagePath: '/getaways/destinations/melbourne.jpg',
  },
  {
    id: 'ntl-hobart',
    title: 'Hobart',
    slug: 'hobart',
    iata: 'HBA',
    departureAirport: 'NTL',
    flightMinutes: 120,
    flightDurationLabel: 'About 2 hours',
    serviceType: 'non-stop',
    scope: 'domestic',
    airlines: ['Jetstar'],
    seasonal: true,
    seasonalNote:
      'Seasonal Jetstar service, 27 October 2026 to 24 April 2027. Confirm current dates with the airline.',
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription:
      'Seasonal non-stop flights to Hobart for cool-climate weekends and Tasmanian road trips.',
    featured: true,
    escapeCategories: ['weekend-escapes', 'outdoor'],
    coverImagePath: '/getaways/destinations/hobart.jpg',
  },
  {
    id: 'ntl-brisbane',
    title: 'Brisbane',
    slug: 'brisbane',
    iata: 'BNE',
    departureAirport: 'NTL',
    flightMinutes: 90,
    flightDurationLabel: 'About 90 minutes',
    serviceType: 'non-stop',
    scope: 'domestic',
    airlines: ['Jetstar', 'QantasLink', 'Virgin Australia'],
    seasonal: false,
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription: 'One of the busiest routes from Newcastle — easy for work or a long weekend.',
    featured: false,
    escapeCategories: ['weekend-escapes', 'family'],
    coverImagePath: '/getaways/destinations/brisbane.jpg',
  },
  {
    id: 'ntl-gold-coast',
    title: 'Gold Coast',
    slug: 'gold-coast',
    iata: 'OOL',
    departureAirport: 'NTL',
    flightMinutes: 60,
    flightDurationLabel: 'From 60 minutes',
    serviceType: 'non-stop',
    scope: 'domestic',
    airlines: ['FlyPelican', 'Jetstar'],
    seasonal: false,
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription: 'Beach breaks and hinterland escapes under two hours from home.',
    featured: false,
    escapeCategories: ['weekend-escapes', 'outdoor', 'family'],
    coverImagePath: '/getaways/destinations/gold-coast.jpg',
  },
  {
    id: 'ntl-adelaide',
    title: 'Adelaide',
    slug: 'adelaide',
    iata: 'ADL',
    departureAirport: 'NTL',
    flightMinutes: 140,
    flightDurationLabel: 'About 2 hours 20 minutes',
    serviceType: 'non-stop',
    scope: 'domestic',
    airlines: ['QantasLink'],
    seasonal: false,
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription: 'Wine country and city weekends via QantasLink non-stop from Newcastle.',
    featured: false,
    escapeCategories: ['weekend-escapes', 'food-wine'],
  },
  {
    id: 'ntl-canberra',
    title: 'Canberra',
    slug: 'canberra',
    iata: 'CBR',
    departureAirport: 'NTL',
    flightMinutes: 60,
    flightDurationLabel: 'About 1 hour',
    serviceType: 'non-stop',
    scope: 'domestic',
    airlines: ['FlyPelican', 'Link Airways'],
    seasonal: false,
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription: 'Capital-city day trips and overnight stays without the long drive.',
    featured: false,
    escapeCategories: ['day-trips', 'weekend-escapes'],
    coverImagePath: '/getaways/destinations/canberra.jpg',
  },
  {
    id: 'ntl-sydney',
    title: 'Sydney',
    slug: 'sydney',
    iata: 'SYD',
    departureAirport: 'NTL',
    flightMinutes: 40,
    flightDurationLabel: 'About 40 minutes',
    serviceType: 'non-stop',
    scope: 'domestic',
    airlines: ['FlyPelican'],
    seasonal: false,
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription: 'A short FlyPelican hop to Sydney. Confirm current days with the airline.',
    featured: false,
    escapeCategories: ['day-trips'],
    coverImagePath: '/getaways/destinations/sydney.jpg',
  },
  {
    id: 'ntl-lord-howe',
    title: 'Lord Howe Island',
    slug: 'lord-howe-island',
    iata: 'LDH',
    departureAirport: 'NTL',
    flightMinutes: 110,
    flightDurationLabel: 'About 1 hour 50 minutes',
    serviceType: 'non-stop',
    scope: 'domestic',
    airlines: ['Eastern Air Services'],
    seasonal: false,
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription:
      'A rare island escape reachable from Newcastle — confirm current Eastern Air Services schedules before planning.',
    featured: true,
    escapeCategories: ['unique-stays', 'outdoor'],
    coverImagePath: '/getaways/destinations/lord-howe.jpg',
  },
  {
    id: 'ntl-narrabri',
    title: 'Narrabri',
    slug: 'narrabri',
    iata: 'NAA',
    departureAirport: 'NTL',
    flightMinutes: 60,
    flightDurationLabel: 'About 1 hour',
    serviceType: 'non-stop',
    scope: 'domestic',
    airlines: ['FlyPelican'],
    seasonal: false,
    routeStatus: 'active',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription: 'Regional FlyPelican service into north-west NSW.',
    featured: false,
    escapeCategories: ['outdoor'],
  },
  {
    id: 'ntl-cairns',
    title: 'Cairns',
    slug: 'cairns',
    iata: 'CNS',
    departureAirport: 'NTL',
    flightMinutes: 180,
    flightDurationLabel: 'About 3 hours',
    serviceType: 'non-stop',
    scope: 'domestic',
    airlines: ['Jetstar'],
    seasonal: true,
    seasonalNote:
      'Newcastle Airport states the seasonal Jetstar Cairns route is not operating this season, with a hoped return in 2027.',
    routeStatus: 'suspended',
    officialSourceUrl: NTL_OFFICIAL_DESTINATIONS_URL,
    verifiedAt: NTL_FLIGHT_DATA_VERIFIED_AT,
    shortDescription: 'Seasonal Cairns route currently suspended — not offered as an available getaway.',
    featured: false,
  },
]

export function activeFlightDestinations(
  destinations: VerifiedFlightDestination[] = VERIFIED_NTL_FLIGHT_DESTINATIONS,
) {
  return destinations.filter((destination) => destination.routeStatus === 'active')
}

export function featuredFlightDestinations(
  destinations: VerifiedFlightDestination[] = VERIFIED_NTL_FLIGHT_DESTINATIONS,
) {
  return activeFlightDestinations(destinations).filter((destination) => destination.featured)
}

export function flightServiceLabel(serviceType: FlightServiceType): string {
  switch (serviceType) {
    case 'non-stop':
      return 'Non-stop'
    case 'via-stop':
      return 'Via stop'
    case 'connecting':
      return 'Connecting'
    default: {
      const unreachable: never = serviceType
      return unreachable
    }
  }
}

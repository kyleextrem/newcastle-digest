/**
 * Local-only Getaways discovery fixtures.
 * Never publish these documents to production Sanity.
 * Used by /dev/getaways-landing so the full platform UI can be reviewed
 * while live content remains thin.
 */

import type { GetawaysLandingData, GetawayDestination, JournalPost } from '@/lib/sanity'
import type { GetawayCoverSource } from '@/lib/getaways-media'
import {
  GETAWAYS_HERO_HEADLINE,
  GETAWAYS_HERO_SUPPORT,
} from '@/lib/getaways-discovery'
import {
  asFinderEligibleJournalPost,
  LOCAL_DISCOVERY_DEFAULT_COPY,
  LOCAL_DISCOVERY_DEFAULT_HEADING,
} from '@/lib/getaways-local-discovery'
import { resolveFlightDestinations } from '@/lib/getaways-flights'
import { DEFAULT_GETAWAYS_INTRO, GETAWAYS_SEO_DESCRIPTION, GETAWAYS_SEO_TITLE } from '@/lib/getaways-seo'

export type FixtureGetawayPost = GetawayCoverSource

const IMG = {
  coast: '/newcastle/home_page_hero_1770512738346-7f84847b-e26d-4a6c-a2df-7cdba14b25e1.png',
  valley: '/newcastle/205071-2-42a04668-8baa-4c4a-acdf-1683e7c9333f.png',
  harbour: '/newcastle/205067-2-151dbbe2-d98d-4242-9f36-a0c3783d4874.png',
  hills: '/newcastle/205091-2-09d6d7c1-47e3-48d7-84a4-672f358f231d.png',
  food: '/advertising/st-lucia-honeysuckle.jpg',
  stay: '/advertising/sando-man-katsu.jpg',
} as const

function fixturePost(
  partial: Omit<FixtureGetawayPost, 'section' | 'excerpt'> & {
    excerpt?: string
    section?: JournalPost['section']
  },
): FixtureGetawayPost {
  return {
    section: partial.section || 'getaways',
    excerpt: partial.excerpt || '',
    ...partial,
  }
}

export const getawaysFixtureLocalJournal: FixtureGetawayPost[] = [
  fixturePost({
    _id: 'fixture-journal-markets',
    section: 'journal',
    title: 'Newcastle markets guide',
    slug: 'newcastle-markets-guide',
    publishedAt: '2026-01-05T00:00:00.000Z',
    excerpt: 'Where to browse, graze and pick up something worth taking home.',
    category: { title: 'Guides', slug: 'guides' },
    fixtureCoverUrl: IMG.harbour,
  }),
  fixturePost({
    _id: 'fixture-journal-dogs',
    section: 'journal',
    title: 'Dog-friendly Newcastle',
    slug: 'dog-friendly-newcastle',
    publishedAt: '2026-01-08T00:00:00.000Z',
    excerpt: 'Beaches, walks and spots that work with a dog in tow.',
    category: { title: 'Outdoors', slug: 'outdoors' },
    fixtureCoverUrl: IMG.coast,
  }),
  fixturePost({
    _id: 'fixture-journal-breakfast',
    section: 'journal',
    title: 'Early morning breakfast in Newcastle',
    slug: 'early-morning-breakfast-newcastle-cafes-open-before-7am',
    publishedAt: '2026-01-15T00:00:00.000Z',
    excerpt: 'Cafes open before seven for locals who start early.',
    category: { title: 'Food & drink', slug: 'food-drink' },
    fixtureCoverUrl: IMG.food,
  }),
  fixturePost({
    _id: 'fixture-journal-holidays',
    section: 'journal',
    title: 'Newcastle school holidays ideas',
    slug: 'newcastle-school-holidays-summer-2027',
    publishedAt: '2026-01-18T00:00:00.000Z',
    excerpt: 'Easy days out when the kids are off school.',
    category: { title: 'Family', slug: 'family' },
    fixtureCoverUrl: IMG.hills,
  }),
]

export const getawaysFixtureDestinations: GetawayDestination[] = [
  {
    _id: 'fixture-dest-hunter',
    title: 'Hunter Valley',
    slug: 'hunter-valley',
    shortDescription: 'Cellar doors, long lunches and quiet overnight stays.',
    description: 'Wine country within an easy drive of Newcastle.',
    region: 'hunter-valley',
    driveMinutes: 60,
    driveTimeLabel: 'About one hour from Newcastle',
  },
  {
    _id: 'fixture-dest-port',
    title: 'Port Stephens',
    slug: 'port-stephens',
    shortDescription: 'Beaches, boats and coastal weekends north of town.',
    region: 'port-stephens',
    driveMinutes: 50,
    driveTimeLabel: 'Under an hour from Newcastle',
  },
  {
    _id: 'fixture-dest-barrington',
    title: 'Barrington Tops',
    slug: 'barrington-tops',
    shortDescription: 'Cooler air, bush walks and cabin country.',
    region: 'barrington-tops',
    driveMinutes: 120,
    driveTimeLabel: 'About two hours from Newcastle',
  },
]

export const getawaysFixturePosts: FixtureGetawayPost[] = [
  fixturePost({
    _id: 'fixture-getaway-hunter-weekend',
    title: 'A Hunter Valley weekend from Newcastle',
    slug: 'fixture-hunter-valley-weekend',
    publishedAt: '2026-02-10T00:00:00.000Z',
    excerpt: 'Two nights of cellar doors, a long lunch and a quiet cottage stay.',
    tripType: 'weekend-escapes',
    destination: { title: 'Hunter Valley', slug: 'hunter-valley' },
    travel: {
      destinationName: 'Hunter Valley',
      region: 'hunter-valley',
      driveTimeFromNewcastle: 'Approximately one hour',
      driveMinutes: 60,
      recommendedDuration: 'Two nights',
      durationBucket: 'weekend',
      suitableFor: 'Couples and food lovers',
      indicativeBudget: 'From $250 / night',
      budgetRange: '200-400',
    },
    fixtureCoverUrl: IMG.valley,
  }),
  fixturePost({
    _id: 'fixture-getaway-port-day',
    title: 'Port Stephens day trip ideas',
    slug: 'fixture-port-stephens-day-trip',
    publishedAt: '2026-02-08T00:00:00.000Z',
    excerpt: 'Leave after breakfast, swim before lunch, home before dark.',
    tripType: 'day-trips',
    destination: { title: 'Port Stephens', slug: 'port-stephens' },
    travel: {
      region: 'port-stephens',
      driveTimeFromNewcastle: 'Under an hour',
      driveMinutes: 50,
      recommendedDuration: 'One day',
      durationBucket: 'day-trip',
      suitableFor: 'Families and beach days',
    },
    fixtureCoverUrl: IMG.coast,
  }),
  fixturePost({
    _id: 'fixture-getaway-cabin',
    title: 'A cabin stay above the Hunter',
    slug: 'fixture-hunter-cabin-stay',
    publishedAt: '2026-02-05T00:00:00.000Z',
    excerpt: 'Wood-fired evenings and a stay that feels worth the booking.',
    tripType: 'unique-stays',
    destination: { title: 'Hunter Valley', slug: 'hunter-valley' },
    travel: {
      region: 'hunter-valley',
      driveTimeFromNewcastle: 'Approximately 75 minutes',
      driveMinutes: 75,
      recommendedDuration: 'Two nights',
      durationBucket: 'weekend',
      bookingUrl: 'https://example.com/fixture-booking',
      bookingLabel: 'View the stay',
      commercialReferral: false,
      indicativeBudget: 'From $320 / night',
      budgetRange: '200-400',
      petFriendly: true,
    },
    fixtureCoverUrl: IMG.stay,
  }),
  fixturePost({
    _id: 'fixture-getaway-wine',
    title: 'Hunter Valley food and wine circuit',
    slug: 'fixture-hunter-food-wine',
    publishedAt: '2026-01-28T00:00:00.000Z',
    excerpt: 'Where to eat, taste and linger within an hour of Newcastle.',
    tripType: 'food-wine',
    destination: { title: 'Hunter Valley', slug: 'hunter-valley' },
    travel: {
      region: 'hunter-valley',
      driveMinutes: 60,
      driveTimeFromNewcastle: 'About one hour',
      durationBucket: 'day-trip',
      recommendedDuration: 'Day trip or overnight',
    },
    fixtureCoverUrl: IMG.food,
  }),
  fixturePost({
    _id: 'fixture-getaway-barrington',
    title: 'Barrington Tops for a longer break',
    slug: 'fixture-barrington-extended',
    publishedAt: '2026-01-20T00:00:00.000Z',
    excerpt: 'Cooler nights, longer walks and three nights away from the coast.',
    tripType: 'outdoor',
    destination: { title: 'Barrington Tops', slug: 'barrington-tops' },
    travel: {
      region: 'barrington-tops',
      driveMinutes: 120,
      driveTimeFromNewcastle: 'About two hours',
      durationBucket: 'extended',
      recommendedDuration: 'Three nights',
      suitableFor: 'Walkers and cabin people',
    },
    fixtureCoverUrl: IMG.hills,
  }),
  fixturePost({
    _id: 'fixture-getaway-family',
    title: 'An easy Port Stephens weekend with kids',
    slug: 'fixture-port-family-weekend',
    publishedAt: '2026-01-12T00:00:00.000Z',
    excerpt: 'Beach mornings, short drives and a stay that works with littles.',
    tripType: 'family',
    destination: { title: 'Port Stephens', slug: 'port-stephens' },
    travel: {
      region: 'port-stephens',
      driveMinutes: 55,
      driveTimeFromNewcastle: 'Under an hour',
      durationBucket: 'weekend',
      recommendedDuration: 'Two nights',
    },
    fixtureCoverUrl: IMG.harbour,
  }),
]

/** Attach fixture cover URLs onto destination cards when image is missing. */
export const getawaysFixtureDestinationCovers: Record<string, string> = {
  'hunter-valley': IMG.valley,
  'port-stephens': IMG.coast,
  'barrington-tops': IMG.hills,
}

/** Local photography stand-ins for flight destination review only. */
export const getawaysFixtureFlightCovers: Record<string, string> = {
  bali: IMG.coast,
  singapore: IMG.harbour,
  perth: IMG.hills,
  melbourne: IMG.food,
  hobart: IMG.hills,
  brisbane: IMG.valley,
  'gold-coast': IMG.coast,
  adelaide: IMG.food,
  canberra: IMG.hills,
  sydney: IMG.harbour,
  'lord-howe-island': IMG.coast,
  narrabri: IMG.valley,
}

export function buildGetawaysFixtureLandingData(): GetawaysLandingData & {
  posts: FixtureGetawayPost[]
  featured: FixtureGetawayPost
  supporting: FixtureGetawayPost[]
  localDiscoveryPosts: FixtureGetawayPost[]
  finderPosts: FixtureGetawayPost[]
} {
  const posts = getawaysFixturePosts
  const featured = posts[0]
  const supporting = posts.slice(1, 3)
  const localDiscoveryPosts = getawaysFixtureLocalJournal
  const finderPosts = [
    ...posts,
    ...localDiscoveryPosts.map((post) => asFinderEligibleJournalPost(post) as FixtureGetawayPost),
  ]

  return {
    posts,
    finderPosts,
    localDiscoveryPosts,
    localDiscoveryHeading: LOCAL_DISCOVERY_DEFAULT_HEADING,
    localDiscoveryCopy: LOCAL_DISCOVERY_DEFAULT_COPY,
    destinations: getawaysFixtureDestinations,
    flightDestinations: resolveFlightDestinations({
      sanityDestinations: [],
      posts,
    }).map((destination) => ({
      ...destination,
      coverFallbackUrl:
        destination.coverFallbackUrl ||
        getawaysFixtureFlightCovers[destination.slug] ||
        IMG.coast,
    })),
    featured,
    supporting,
    commercialCta: {
      heading: 'Give Newcastle locals somewhere to escape to.',
      copy: 'Own an accommodation property, tourism business or experience worth travelling for? Introduce it through Getaways.',
      label: 'Partner with Getaways',
      href: '/work?product=getaways#getaways-advertising',
    },
    introHeading: 'Getaways',
    heroHeadline: GETAWAYS_HERO_HEADLINE,
    introCopy: GETAWAYS_HERO_SUPPORT || DEFAULT_GETAWAYS_INTRO,
    seoTitle: GETAWAYS_SEO_TITLE,
    seoDescription: GETAWAYS_SEO_DESCRIPTION,
  }
}

export function isFixtureGetawayPost(post: JournalPost): post is FixtureGetawayPost {
  return post._id.startsWith('fixture-getaway-')
}

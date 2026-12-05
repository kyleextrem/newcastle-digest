import type { DurationBucket, TripType } from '@/lib/editorial-enums'
import { DURATION_BUCKET_OPTIONS as ENUM_DURATION_BUCKETS, TRIP_TYPE_LABELS } from '@/lib/editorial-enums'
import type { GetawayDestination, JournalPost } from '@/lib/sanity'

export const GETAWAYS_HERO_HEADLINE = 'A little further from home.'

export const GETAWAYS_HERO_SUPPORT =
  'Weekend escapes, unique stays and regional holidays for Newcastle locals - by road or from Newcastle Airport.'

export const DURATION_BUCKET_OPTIONS = ENUM_DURATION_BUCKETS.map((option) => ({
  value: option.value,
  label: option.title,
}))

export type { DurationBucket }

export const DRIVE_TIME_OPTIONS = [
  { value: 0, label: 'Stay local' },
  { value: 60, label: 'Within 1 hour' },
  { value: 120, label: 'Within 2 hours' },
  { value: 180, label: 'Within 3 hours' },
  { value: 999, label: 'Any distance' },
] as const

export type DriveTimeFilter = (typeof DRIVE_TIME_OPTIONS)[number]['value']

/** Curated discovery categories shown on the landing page. */
export const ESCAPE_CATEGORIES = [
  {
    id: 'weekend-escapes' as const,
    label: 'Weekend escapes',
    description: 'Two nights away without the long-haul logistics.',
  },
  {
    id: 'unique-stays' as const,
    label: 'Unique stays',
    description: 'Cabins, cottages and places worth the booking.',
  },
  {
    id: 'day-trips' as const,
    label: 'Day trips',
    description: 'Leave after breakfast, home before dark.',
  },
  {
    id: 'food-wine' as const,
    label: 'Food & wine',
    description: 'Cellar doors, long lunches and regional kitchens.',
  },
  {
    id: 'outdoor' as const,
    label: 'Nature and adventure',
    description: 'Coast, bush and trails within reach of Newcastle.',
  },
  {
    id: 'coastal' as const,
    label: 'Coastal escapes',
    description: 'Beaches and headlands within a short drive of Newcastle.',
  },
  {
    id: 'romantic' as const,
    label: 'Romantic getaways',
    description: 'Slower trips for two.',
  },
  {
    id: 'family' as const,
    label: 'Family getaways',
    description: 'Easy escapes that work with kids in tow.',
  },
] as const

export type EscapeCategoryId = (typeof ESCAPE_CATEGORIES)[number]['id']

export type GetawayFinderFilters = {
  maxDriveMinutes: DriveTimeFilter
  duration: DurationBucket | 'any'
  category: EscapeCategoryId | 'any'
}

/** Journal posts curated into Getaways discovery are treated as Newcastle-local. */
export function isLocalDiscoveryPost(post: Pick<JournalPost, 'section' | 'travel'>): boolean {
  if (post.section === 'journal' || post.section == null) {
    // Only treat as local when drive metadata says so or minutes are explicitly 0.
    // Finder pool journal articles are normalised to driveMinutes: 0 before filtering.
    if (post.travel?.driveMinutes === 0) return true
    const label = `${post.travel?.destinationName || ''} ${post.travel?.region || ''} ${
      post.travel?.driveTimeFromNewcastle || ''
    }`.toLowerCase()
    if (/stay local|newcastle/.test(label) && !/hunter|port stephens|barrington|central coast/.test(label)) {
      return true
    }
  }
  return post.travel?.driveMinutes === 0
}

export function discoveryArticleHref(post: Pick<JournalPost, 'section' | 'slug'>): string {
  switch (post.section) {
    case 'getaways':
      return `/getaways/${post.slug}`
    case 'journal':
    case null:
    case undefined:
      return `/journal/${post.slug}`
    default: {
      const unreachable: never = post.section
      return unreachable
    }
  }
}

export function discoveryCategory(post: Pick<JournalPost, 'tripType' | 'category' | 'section'>): EscapeCategoryId | null {
  if (post.tripType === 'luxury' || post.tripType === 'hotels') return 'unique-stays'
  if (post.tripType === 'couples') return 'romantic'
  if (post.tripType === 'food-drink') return 'food-wine'
  if (post.tripType && isEscapeCategory(post.tripType)) return post.tripType

  const slug = (post.category?.slug || '').toLowerCase()
  const title = (post.category?.title || '').toLowerCase()
  const haystack = `${slug} ${title}`

  if (/food|drink|cafe|coffee|pub|bar|wine|restaurant/.test(haystack)) return 'food-wine'
  if (/family|kids|child|school/.test(haystack)) return 'family'
  if (post.section === 'getaways' && /coast|beach|headland|ocean/.test(haystack)) return 'coastal'
  if (/outdoor|park|walk|nature|bush/.test(haystack)) return 'outdoor'
  if (/hotel|stay|accommodation/.test(haystack)) return 'unique-stays'
  if (/weekend/.test(haystack)) return 'weekend-escapes'
  if (post.section === 'journal' || post.section == null) return 'day-trips'
  return null
}

export { asFinderEligibleJournalPost } from '@/lib/getaways-local-discovery'

export type DestinationCard = {
  id: string
  title: string
  slug: string
  description?: string
  region?: string
  driveLabel?: string
  coverImage?: JournalPost['coverImage']
  coverFallbackUrl?: string
  postCount: number
  href: string
}

export function parseDriveMinutes(value?: string | null, explicit?: number | null): number | null {
  if (typeof explicit === 'number' && Number.isFinite(explicit) && explicit > 0) {
    return Math.round(explicit)
  }
  if (!value) return null
  const normalised = value.trim().toLowerCase()

  const hourMatch = normalised.match(/(\d+(?:\.\d+)?)\s*hour/)
  if (hourMatch) return Math.round(Number(hourMatch[1]) * 60)

  if (/\bone\s+hour\b/.test(normalised) || /\ban\s+hour\b/.test(normalised)) return 60
  if (/\btwo\s+hours?\b/.test(normalised)) return 120
  if (/\bthree\s+hours?\b/.test(normalised)) return 180
  if (/\bfour\s+hours?\b/.test(normalised)) return 240

  const minuteMatch = normalised.match(/(\d+)\s*min/)
  if (minuteMatch) return Number(minuteMatch[1])

  return null
}

export function inferDurationBucket(
  post: Pick<JournalPost, 'tripType' | 'travel' | 'section' | 'category'>,
): DurationBucket | null {
  const explicit = post.travel?.durationBucket
  if (explicit === 'day-trip' || explicit === 'weekend' || explicit === 'extended') {
    return explicit
  }

  switch (post.tripType) {
    case 'day-trips':
      return 'day-trip'
    case 'weekend-escapes':
    case 'romantic':
    case 'couples':
    case 'unique-stays':
    case 'hotels':
    case 'wellness':
      return 'weekend'
    case 'road-trips':
    case 'itineraries':
    case 'outdoor':
    case 'coastal':
    case 'family':
      return 'extended'
    default:
      break
  }

  if (isLocalDiscoveryPost(post) || post.section === 'journal' || post.section == null) {
    return 'day-trip'
  }
  return null
}

export function getawayDriveMinutes(post: JournalPost): number | null {
  if (typeof post.travel?.driveMinutes === 'number' && post.travel.driveMinutes === 0) {
    return 0
  }
  return parseDriveMinutes(post.travel?.driveTimeFromNewcastle, post.travel?.driveMinutes)
}

export function filterGetaways(
  posts: JournalPost[],
  filters: GetawayFinderFilters,
): JournalPost[] {
  return posts.filter((post) => {
    const minutes = getawayDriveMinutes(post)
    const stayLocal = isLocalDiscoveryPost(post) || minutes === 0

    if (filters.maxDriveMinutes === 0) {
      if (!stayLocal) return false
    } else if (filters.maxDriveMinutes < 999) {
      if (minutes === null && !stayLocal) return false
      if (minutes !== null && minutes > filters.maxDriveMinutes) return false
    }

    if (filters.duration !== 'any') {
      const duration = inferDurationBucket(post)
      if (duration !== filters.duration) return false
    }

    if (filters.category !== 'any') {
      if (discoveryCategory(post) !== filters.category) return false
    }

    return true
  })
}

export function categoriesWithPosts(posts: JournalPost[]): EscapeCategoryId[] {
  const present = new Set(
    posts
      .map((post) => discoveryCategory(post))
      .filter((value): value is EscapeCategoryId => value !== null),
  )
  return ESCAPE_CATEGORIES.map((category) => category.id).filter((id) => present.has(id))
}

/** Destination / stay-local cards should only use Getaways posts, not Journal URLs. */
export function getawaysOnlyPosts(posts: JournalPost[]): JournalPost[] {
  return posts.filter((post) => post.section === 'getaways')
}

export function buildDestinationCards(input: {
  destinations: GetawayDestination[]
  posts: JournalPost[]
}): DestinationCard[] {
  const { destinations, posts } = input

  if (destinations.length > 0) {
    return destinations
      .map((destination) => {
        const related = posts.filter((post) => post.destination?.slug === destination.slug)
        const coverPost = related.find((post) => post.coverImage) || related[0]
        return {
          id: destination._id,
          title: destination.title,
          slug: destination.slug,
          description: destination.description || destination.shortDescription,
          region: destination.region,
          driveLabel:
            destination.driveTimeLabel ||
            (destination.driveMinutes
              ? `About ${Math.round(destination.driveMinutes / 60)} hr from Newcastle`
              : related[0]?.travel?.driveTimeFromNewcastle),
          coverImage: destination.image || coverPost?.coverImage,
          postCount: related.length,
          href: `/getaways?destination=${encodeURIComponent(destination.slug)}`,
        } satisfies DestinationCard
      })
      .filter((card) => card.postCount > 0)
  }

  // Fallback: derive destination cards from post travel metadata when no destination docs exist.
  const byKey = new Map<string, DestinationCard>()
  for (const post of posts) {
    const title = post.destination?.title || post.travel?.destinationName || post.travel?.region
    if (!title) continue
    const slug = post.destination?.slug || destinationSlugFromLabel(title)
    const existing = byKey.get(slug)
    if (existing) {
      existing.postCount += 1
      if (!existing.coverImage && post.coverImage) existing.coverImage = post.coverImage
      continue
    }
    byKey.set(slug, {
      id: `derived-${slug}`,
      title: title.replace(/\b\w/g, (char) => char.toUpperCase()),
      slug,
      description: post.excerpt,
      region: post.travel?.region,
      driveLabel: post.travel?.driveTimeFromNewcastle,
      coverImage: post.coverImage,
      postCount: 1,
      href: `/getaways?destination=${encodeURIComponent(slug)}`,
    })
  }

  return [...byKey.values()]
}

export function postsForUniqueStays(posts: JournalPost[]): JournalPost[] {
  return posts.filter((post) => {
    if (post.tripType === 'unique-stays' || post.tripType === 'hotels' || post.tripType === 'luxury') {
      return true
    }
    return Boolean(post.travel?.bookingUrl)
  })
}

export function postsForItineraries(posts: JournalPost[]): JournalPost[] {
  return posts.filter((post) => {
    if (post.tripType === 'itineraries' || post.tripType === 'weekend-escapes' || post.tripType === 'road-trips') {
      return true
    }
    return Boolean(post.travel?.recommendedDuration)
  })
}

export function tripTypeLabel(value?: string | null) {
  if (!value) return null
  return TRIP_TYPE_LABELS[value] || value
}

export function destinationSlugFromLabel(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function postMatchesDestinationSlug(post: JournalPost, slug: string): boolean {
  if (post.destination?.slug === slug) return true
  const labels = [
    post.destination?.title,
    post.travel?.destinationName,
    post.travel?.region,
  ].filter((value): value is string => Boolean(value))
  return labels.some((label) => destinationSlugFromLabel(label) === slug)
}

export function isEscapeCategory(value: string): value is EscapeCategoryId {
  return ESCAPE_CATEGORIES.some((category) => category.id === value)
}

export function isDurationBucket(value: string): value is DurationBucket {
  return DURATION_BUCKET_OPTIONS.some((option) => option.value === value)
}

export function isDriveTimeFilter(value: number): value is DriveTimeFilter {
  return DRIVE_TIME_OPTIONS.some((option) => option.value === value)
}

export type { TripType }

import type { JournalPost } from '@/lib/sanity'

/**
 * Curated Journal guides that can appear in Getaways local discovery
 * until editors set getawaysSettings.localDiscoveryArticles.
 * Only published posts matching these slugs are shown - never fabricated.
 */
export const DEFAULT_LOCAL_DISCOVERY_SLUGS = [
  'newcastle-markets-guide',
  'dog-friendly-newcastle',
  'early-morning-breakfast-newcastle-cafes-open-before-7am',
  'newcastle-school-holidays-summer-2027',
  'spring-school-holidays-newcastle-hunter-2026',
  'newcastle-pubs-bars-games-golf-karaoke',
  'best-date-nights-newcastle-st-lucia',
  'christmas-in-newcastle-2026',
] as const

export const LOCAL_DISCOVERY_DEFAULT_HEADING = 'Explore your own backyard'

export const LOCAL_DISCOVERY_DEFAULT_COPY =
  "You don't have to go far. Rediscover Newcastle and the surrounding region with our local guides."

/**
 * Seasonal guides with a known end date, used until editors set discoveryExpiresAt in Sanity.
 * Dates are inclusive through the previous calendar day in Australia/Sydney.
 */
export const EDITORIAL_DISCOVERY_EXPIRY: Record<string, string> = {
  'spring-school-holidays-newcastle-hunter-2026': '2026-10-09',
}

export function editorialDiscoveryExpiry(post: {
  slug?: string | null
  discoveryExpiresAt?: string | null
}): string | null {
  if (post.discoveryExpiresAt) return post.discoveryExpiresAt
  if (post.slug && EDITORIAL_DISCOVERY_EXPIRY[post.slug]) {
    return EDITORIAL_DISCOVERY_EXPIRY[post.slug]
  }
  return null
}

/** Evergreen guides stay. Seasonal guides leave once their expiry date has passed. */
export function isEditorialGuideCurrent(
  post: { slug?: string | null; discoveryExpiresAt?: string | null },
  now: Date = new Date(),
): boolean {
  const expiry = editorialDiscoveryExpiry(post)
  if (!expiry) return true
  const end = new Date(expiry)
  if (Number.isNaN(end.getTime())) return true
  return now.getTime() <= end.getTime()
}

/** Theme labels for the backyard editorial section - derived from category/slug, not invented stories. */
export function localDiscoveryTheme(input: {
  categorySlug?: string | null
  categoryTitle?: string | null
  slug?: string | null
  title?: string | null
}): string {
  const slug = (input.categorySlug || '').toLowerCase()
  const haystack = `${input.slug || ''} ${input.title || ''} ${input.categoryTitle || ''}`.toLowerCase()

  if (/market/.test(haystack) || slug.includes('market')) return 'Local markets'
  if (/beach|outdoor|dog-friendly|walk|park/.test(haystack) || slug === 'outdoors') {
    return 'Beaches & outdoors'
  }
  if (/family|school.holiday|kids|children/.test(haystack) || slug === 'family') {
    return 'Family activities'
  }
  if (/cafe|coffee|breakfast|pub|bar|food|drink|restaurant|date.night/.test(haystack)) {
    return 'Food & drink'
  }
  if (/christmas|hidden|experience|date/.test(haystack)) return 'Local experiences'
  if (/day.trip|hunter|road/.test(haystack)) return 'Day trips'
  if (slug === 'guides' || /things.to.do|guide/.test(haystack)) return 'Things to do'
  return input.categoryTitle || 'Local guide'
}

/** Normalise editor-curated Journal posts for Finder filters without mutating Sanity documents. */
export function asFinderEligibleJournalPost(post: JournalPost): JournalPost {
  if (post.section === 'getaways') return post
  return {
    ...post,
    section: 'journal',
    travel: {
      ...post.travel,
      driveMinutes: post.travel?.driveMinutes ?? 0,
      driveTimeFromNewcastle: post.travel?.driveTimeFromNewcastle || 'Stay local',
      durationBucket: post.travel?.durationBucket || 'day-trip',
      destinationName: post.travel?.destinationName || 'Newcastle',
      region: post.travel?.region || 'other',
    },
  }
}

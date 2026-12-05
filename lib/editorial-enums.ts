/**
 * Canonical editorial enums shared by Studio schema, frontend labels and GrokBot docs.
 * Keep Studio option lists and website label maps in sync through this module.
 */

export const CONTENT_KIND_OPTIONS = [
  { title: 'Standard editorial', value: 'editorial' },
  { title: 'Guide', value: 'guide' },
  { title: 'Review', value: 'review' },
  { title: 'Sponsored feature', value: 'sponsored-feature' },
] as const

export type ContentKind = (typeof CONTENT_KIND_OPTIONS)[number]['value']

/**
 * Canonical Getaways trip type is `weekend-escapes`.
 * `weekend-trips` is retained only as a legacy label for any older documents;
 * do not offer it as a new Studio option.
 */
export const TRIP_TYPE_OPTIONS = [
  { title: 'Unique stays', value: 'unique-stays' },
  { title: 'Weekend escapes', value: 'weekend-escapes' },
  { title: 'Day trips', value: 'day-trips' },
  { title: 'Food & wine', value: 'food-wine' },
  { title: 'Family getaways', value: 'family' },
  { title: 'Romantic escapes', value: 'romantic' },
  { title: 'Outdoor adventures', value: 'outdoor' },
  { title: 'Coastal escapes', value: 'coastal' },
  { title: 'Wellness retreats', value: 'wellness' },
  { title: 'Hotels', value: 'hotels' },
  { title: 'Food & drink', value: 'food-drink' },
  { title: 'Road trips', value: 'road-trips' },
  { title: 'Things to do', value: 'things-to-do' },
  { title: 'Itineraries', value: 'itineraries' },
  { title: 'Couples', value: 'couples' },
  { title: 'Luxury', value: 'luxury' },
  { title: 'Budget', value: 'budget' },
] as const

export type TripType = (typeof TRIP_TYPE_OPTIONS)[number]['value']

/** Legacy values that may exist in older documents but are not offered in Studio. */
export const LEGACY_TRIP_TYPE_LABELS: Record<string, string> = {
  'weekend-trips': 'Weekend trips',
}

export const TRIP_TYPE_LABELS: Record<string, string> = {
  ...Object.fromEntries(TRIP_TYPE_OPTIONS.map((option) => [option.value, option.title])),
  ...LEGACY_TRIP_TYPE_LABELS,
}

export const REGION_OPTIONS = [
  { title: 'Hunter Valley', value: 'hunter-valley' },
  { title: 'Port Stephens', value: 'port-stephens' },
  { title: 'Central Coast', value: 'central-coast' },
  { title: 'Barrington Tops', value: 'barrington-tops' },
  { title: 'Mid North Coast', value: 'mid-north-coast' },
  { title: 'Other', value: 'other' },
] as const

export type TravelRegion = (typeof REGION_OPTIONS)[number]['value']

export const REGION_LABELS: Record<string, string> = Object.fromEntries(
  REGION_OPTIONS.map((option) => [option.value, option.title]),
)

/** Structured duration buckets for Getaway Finder filters. */
export const DURATION_BUCKET_OPTIONS = [
  { title: 'Day trip', value: 'day-trip' },
  { title: 'Weekend', value: 'weekend' },
  { title: 'Extended', value: 'extended' },
] as const

export type DurationBucket = (typeof DURATION_BUCKET_OPTIONS)[number]['value']

export const DURATION_BUCKET_LABELS: Record<DurationBucket, string> = Object.fromEntries(
  DURATION_BUCKET_OPTIONS.map((option) => [option.value, option.title]),
) as Record<DurationBucket, string>

/** Indicative budget bands for future discovery filters. */
export const BUDGET_RANGE_OPTIONS = [
  { title: 'Under $200 / night', value: 'under-200' },
  { title: '$200–$400 / night', value: '200-400' },
  { title: '$400+ / night', value: '400-plus' },
] as const

export type BudgetRange = (typeof BUDGET_RANGE_OPTIONS)[number]['value']

export const VISIT_STATUS_OPTIONS = [
  { title: 'Personally visited or experienced', value: 'visited' },
  { title: 'Independently researched', value: 'researched' },
  { title: 'Hosted or gifted experience', value: 'hosted' },
  { title: 'Paid partnership', value: 'paid-partnership' },
] as const

export type VisitStatus = (typeof VISIT_STATUS_OPTIONS)[number]['value']

export const VISIT_STATUS_LABELS: Record<VisitStatus, string> = {
  visited: 'Personally visited or experienced',
  researched: 'Independently researched',
  hosted: 'Hosted or gifted experience',
  'paid-partnership': 'Paid partnership',
}

export const SECTION_OPTIONS = [
  { title: 'Journal', value: 'journal' },
  { title: 'Getaways', value: 'getaways' },
] as const

export type EditorialSection = (typeof SECTION_OPTIONS)[number]['value']

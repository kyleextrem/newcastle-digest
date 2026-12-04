import { createClient } from 'next-sanity'
import imageUrlBuilder from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url/lib/types/types'
import type { TypedObject } from '@portabletext/types'
import type { ContentKind, VisitStatus } from '@/lib/editorial-enums'
import {
  REGION_LABELS,
  TRIP_TYPE_LABELS,
  VISIT_STATUS_LABELS,
} from '@/lib/editorial-enums'
import { isWithinEditorialWindow } from '@/lib/editorial-dates'
import {
  resolveActiveSponsorship,
  type ActiveSponsorship,
  type CommercialCampaignRecord,
} from '@/lib/sponsorship'

export type { ContentKind, VisitStatus }
export { REGION_LABELS, TRIP_TYPE_LABELS, VISIT_STATUS_LABELS }

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'
export const apiVersion = '2025-01-01'

export const JOURNAL_SETTINGS_ID = 'journalSettings'
export const GETAWAYS_SETTINGS_ID = 'getawaysSettings'

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  token: process.env.SANITY_API_TOKEN,
})

const builder = imageUrlBuilder(client)

export function urlFor(source: SanityImageSource) {
  return builder.image(source)
}

export type SanityImage = {
  asset?: { _ref?: string; _id?: string }
  alt?: string
  caption?: string
}

export type ContentSection = 'journal' | 'getaways'

export type JournalCategory = {
  _id: string
  title: string
  slug: string
  description?: string
}

export type JournalAuthor = {
  _id: string
  name: string
  bio?: string
  photo?: SanityImage
}

export type JournalDestination = {
  title: string
  slug: string
}

export type GetawayDestination = {
  _id: string
  title: string
  slug: string
  description?: string
}

export type TravelSummary = {
  destinationName?: string
  region?: string
  driveTimeFromNewcastle?: string
  recommendedDuration?: string
  suitableFor?: string
  indicativeBudget?: string
  priceVerifiedAt?: string
  officialWebsite?: string
  bookingUrl?: string
  bookingLabel?: string
  commercialReferral?: boolean
}

export type JournalPost = {
  _id: string
  title: string
  slug: string
  section?: ContentSection | null
  contentKind?: ContentKind | null
  publishedAt: string
  _updatedAt?: string
  updatedAt?: string
  excerpt: string
  standfirst?: string
  seoTitle?: string
  seoDescription?: string
  tripType?: string
  isEvergreenGuide?: boolean
  isPaidContent?: boolean
  paidContentLabel?: string
  visitStatus?: VisitStatus
  visitDisclosure?: string
  travel?: TravelSummary
  coverImage?: SanityImage
  category?: {
    _id?: string
    title: string
    slug: string
  }
  destination?: JournalDestination
  author?: {
    name: string
  }
  relatedPosts?: JournalPost[]
  body?: TypedObject[]
  activeSponsorship?: ActiveSponsorship | null
}

export type CommercialCta = {
  heading: string
  copy: string
  label: string
  href: string
}

export type SeasonalPromotion = {
  article?: JournalPost | null
  label?: string
  startsAt?: string
  endsAt?: string
}

export type JournalSettings = {
  introHeading?: string
  introCopy?: string
  leadFeatured?: JournalPost | null
  secondaryFeatured?: JournalPost[]
  essentialGuides?: JournalPost[]
  seasonalGuides?: SeasonalPromotion[]
  commercialCtaHeading?: string
  commercialCtaCopy?: string
  commercialCtaLabel?: string
  commercialCtaHref?: string
}

export type GetawaysSettings = {
  introHeading?: string
  introCopy?: string
  leadFeatured?: JournalPost | null
  secondaryFeatured?: JournalPost[]
  commercialCtaHeading?: string
  commercialCtaCopy?: string
  commercialCtaLabel?: string
  commercialCtaHref?: string
}

export type JournalLandingData = {
  posts: JournalPost[]
  categories: JournalCategory[]
  featured: {
    lead: JournalPost | null
    secondary: JournalPost[]
  }
  essentialGuides: JournalPost[]
  seasonalGuides: Array<{ post: JournalPost; label?: string }>
  commercialCta: CommercialCta
  introHeading: string
  introCopy: string
}

export type GetawaysLandingData = {
  posts: JournalPost[]
  destinations: GetawayDestination[]
  featured: JournalPost | null
  supporting: JournalPost[]
  commercialCta: CommercialCta
  introHeading: string
  introCopy: string
}

const cardFields = `
  _id,
  title,
  "slug": slug.current,
  "section": select(section == "getaways" => "getaways", "journal"),
  contentKind,
  publishedAt,
  _updatedAt,
  updatedAt,
  excerpt,
  standfirst,
  seoTitle,
  seoDescription,
  tripType,
  isEvergreenGuide,
  isPaidContent,
  paidContentLabel,
  visitStatus,
  coverImage,
  category->{ _id, title, "slug": slug.current },
  destination->{ title, "slug": slug.current },
  author->{ name },
  travel
`

const postFields = `
  ${cardFields}
`

const publishedPost = `_type == "post" && defined(slug.current) && defined(publishedAt)`
const journalPost = `${publishedPost} && coalesce(section, "journal") == "journal"`
const getawayPost = `${publishedPost} && section == "getaways"`

const campaignFields = `
  _id,
  title,
  "campaignId": campaignId.current,
  campaignType,
  placementType,
  approvalStatus,
  paused,
  startsAt,
  endsAt,
  headline,
  promotionalDescription,
  creative,
  ctaLabel,
  ctaUrl,
  "targetArticleIds": targetArticles[]._ref,
  "targetCategoryId": targetCategory._ref,
  "targetCategorySlug": targetCategory->slug.current,
  advertiser->{
    _id,
    name,
    "slug": slug.current,
    status,
    website,
    shortDescription,
    logo
  }
`

export const postsQuery = `*[${journalPost}] | order(publishedAt desc) {
  ${postFields}
}`

export const recentPostsQuery = `*[${journalPost}] | order(publishedAt desc)[0...3] {
  ${postFields}
}`

export const postBySlugQuery = `*[${journalPost} && slug.current == $slug][0] {
  ${postFields},
  body,
  visitDisclosure,
  relatedPosts[]->{
    ${cardFields}
  }
}`

export const postSlugsQuery = `*[${journalPost}]{ "slug": slug.current }`

export type SitemapPost = {
  slug: string
  lastModified: string
  section: ContentSection
}

export const sitemapPostsQuery = `*[${publishedPost}]{
  "slug": slug.current,
  "lastModified": coalesce(updatedAt, _updatedAt, publishedAt),
  "section": select(section == "getaways" => "getaways", "journal")
}`

export const relatedPostsQuery = `*[${journalPost} && slug.current != $slug] | order(select(category->slug.current == $categorySlug => 0, 1) asc, publishedAt desc)[0...3] {
  ${postFields}
}`

export const getawaysQuery = `*[${getawayPost}] | order(publishedAt desc) {
  ${postFields}
}`

export const latestGetawayQuery = `*[${getawayPost}] | order(publishedAt desc)[0] {
  ${postFields}
}`

export const getawayBySlugQuery = `*[${getawayPost} && slug.current == $slug][0] {
  ${postFields},
  body,
  visitDisclosure,
  relatedPosts[]->{
    ${cardFields}
  }
}`

export const getawaySlugsQuery = `*[${getawayPost}]{ "slug": slug.current }`

export const relatedGetawaysQuery = `*[${getawayPost} && slug.current != $slug] | order(select(destination->slug.current == $destinationSlug => 0, 1) asc, publishedAt desc)[0...3] {
  ${postFields}
}`

export const destinationsWithGetawaysQuery = `*[_type == "destination" && _id in *[${getawayPost}].destination._ref] | order(title asc) {
  _id,
  title,
  "slug": slug.current,
  description
}`

export const categoriesQuery = `*[_type == "category"] | order(title asc) {
  _id,
  title,
  "slug": slug.current,
  description
}`

export const categoriesWithPostsQuery = `*[_type == "category" && count(*[${journalPost} && references(^._id)]) > 0] | order(title asc) {
  _id,
  title,
  "slug": slug.current,
  description
}`

export const journalSettingsQuery = `*[_type == "journalSettings" && _id == $id][0]{
  introHeading,
  introCopy,
  leadFeatured->{
    ${cardFields}
  },
  secondaryFeatured[]->{
    ${cardFields}
  },
  essentialGuides[]->{
    ${cardFields}
  },
  seasonalGuides[]{
    label,
    startsAt,
    endsAt,
    article->{
      ${cardFields}
    }
  },
  commercialCtaHeading,
  commercialCtaCopy,
  commercialCtaLabel,
  commercialCtaHref
}`

export const getawaysSettingsQuery = `*[_type == "getawaysSettings" && _id == $id][0]{
  introHeading,
  introCopy,
  leadFeatured->{
    ${cardFields}
  },
  secondaryFeatured[]->{
    ${cardFields}
  },
  commercialCtaHeading,
  commercialCtaCopy,
  commercialCtaLabel,
  commercialCtaHref
}`

export const approvedCampaignsQuery = `*[
  _type == "commercialCampaign" &&
  approvalStatus == "approved" &&
  paused != true &&
  defined(startsAt) &&
  defined(endsAt) &&
  defined(campaignId.current)
]{
  ${campaignFields}
}`

const DEFAULT_JOURNAL_INTRO =
  'Your guide to discovering more of Newcastle. From places to eat and things to do, to local stories and guides worth keeping.'

const DEFAULT_GETAWAYS_INTRO =
  'Places worth escaping to from Newcastle. Discover unique stays, weekend escapes, day trips and destinations worth exploring, all within reach of home.'

function fallbackCta(section: 'journal' | 'getaways'): CommercialCta {
  if (section === 'getaways') {
    return {
      heading: 'Give Newcastle locals somewhere to escape to.',
      copy: 'Own an accommodation property, tourism business or experience worth travelling for? Introduce it to the Newcastle Digest community through Getaways.',
      label: 'Partner with Getaways',
      href: '/work?product=getaways#getaways-advertising',
    }
  }

  return {
    heading: 'Connect with Newcastle locals',
    copy: 'Partner with Newcastle Digest through sponsored features, local guide sponsorships and editorial campaigns.',
    label: 'Explore guide sponsorships',
    href: '/work?product=guide-sponsorship#guide-sponsorships',
  }
}

function resolveCta(
  settings: Partial<CommercialCta & {
    commercialCtaHeading?: string
    commercialCtaCopy?: string
    commercialCtaLabel?: string
    commercialCtaHref?: string
  }> | null | undefined,
  section: 'journal' | 'getaways',
): CommercialCta {
  const defaults = fallbackCta(section)
  const href = settings?.commercialCtaHref?.trim() || defaults.href
  return {
    heading: settings?.commercialCtaHeading?.trim() || defaults.heading,
    copy: settings?.commercialCtaCopy?.trim() || defaults.copy,
    label: settings?.commercialCtaLabel?.trim() || defaults.label,
    href: href || '/work',
  }
}

function uniquePosts(posts: Array<JournalPost | null | undefined>): JournalPost[] {
  const seen = new Set<string>()
  const result: JournalPost[] = []
  for (const post of posts) {
    if (!post?._id || seen.has(post._id)) continue
    seen.add(post._id)
    result.push(post)
  }
  return result
}

async function getApprovedCampaigns(): Promise<CommercialCampaignRecord[]> {
  if (!projectId || projectId === 'your_project_id') return []
  try {
    return await client.fetch(approvedCampaignsQuery)
  } catch {
    return []
  }
}

export async function attachActiveSponsorships<T extends JournalPost>(
  posts: T[],
  campaigns?: CommercialCampaignRecord[],
): Promise<Array<T & { activeSponsorship: ActiveSponsorship | null }>> {
  const records = campaigns ?? (await getApprovedCampaigns())
  return posts.map((post) => ({
    ...post,
    activeSponsorship: resolveActiveSponsorship({
      articleId: post._id,
      categoryId: post.category?._id,
      categorySlug: post.category?.slug,
      campaigns: records,
    }),
  }))
}

export async function getPosts(): Promise<JournalPost[]> {
  if (!projectId) return []
  try {
    const posts = await client.fetch(postsQuery)
    return attachActiveSponsorships(posts)
  } catch {
    return []
  }
}

export async function getRecentPosts(): Promise<JournalPost[]> {
  if (!projectId || projectId === 'your_project_id') return []
  try {
    const posts = await client.fetch(recentPostsQuery)
    return attachActiveSponsorships(posts)
  } catch {
    return []
  }
}

export async function getPostBySlug(slug: string): Promise<JournalPost | null> {
  if (!projectId) return null
  try {
    const post = await client.fetch(postBySlugQuery, { slug })
    if (!post) return null
    const [withSponsorship] = await attachActiveSponsorships([post])
    return withSponsorship
  } catch {
    return null
  }
}

export async function getPostSlugs(): Promise<{ slug: string }[]> {
  if (!projectId || projectId === 'your_project_id') return []
  try {
    return await client.fetch(postSlugsQuery)
  } catch {
    return []
  }
}

export async function getSitemapPosts(): Promise<SitemapPost[]> {
  if (!projectId || projectId === 'your_project_id') return []
  try {
    return await client.fetch(sitemapPostsQuery)
  } catch {
    return []
  }
}

export async function getRelatedPosts(slug: string, categorySlug?: string): Promise<JournalPost[]> {
  if (!projectId) return []
  try {
    const posts = await client.fetch(relatedPostsQuery, { slug, categorySlug: categorySlug ?? '' })
    return attachActiveSponsorships(posts)
  } catch {
    return []
  }
}

export async function getCategories(): Promise<JournalCategory[]> {
  if (!projectId || projectId === 'your_project_id') return []
  try {
    return await client.fetch(categoriesQuery)
  } catch {
    return []
  }
}

export async function getCategoriesWithPosts(): Promise<JournalCategory[]> {
  if (!projectId || projectId === 'your_project_id') return []
  try {
    return await client.fetch(categoriesWithPostsQuery)
  } catch {
    return []
  }
}

export async function getGetaways(): Promise<JournalPost[]> {
  if (!projectId || projectId === 'your_project_id') return []
  try {
    const posts = await client.fetch(getawaysQuery)
    return attachActiveSponsorships(posts)
  } catch {
    return []
  }
}

export async function getLatestGetaway(): Promise<JournalPost | null> {
  if (!projectId || projectId === 'your_project_id') return null
  try {
    const post = await client.fetch(latestGetawayQuery)
    if (!post) return null
    const [withSponsorship] = await attachActiveSponsorships([post])
    return withSponsorship
  } catch {
    return null
  }
}

export async function getGetawayBySlug(slug: string): Promise<JournalPost | null> {
  if (!projectId) return null
  try {
    const post = await client.fetch(getawayBySlugQuery, { slug })
    if (!post) return null
    const [withSponsorship] = await attachActiveSponsorships([post])
    return withSponsorship
  } catch {
    return null
  }
}

export async function getGetawaySlugs(): Promise<{ slug: string }[]> {
  if (!projectId || projectId === 'your_project_id') return []
  try {
    return await client.fetch(getawaySlugsQuery)
  } catch {
    return []
  }
}

export async function getRelatedGetaways(slug: string, destinationSlug?: string): Promise<JournalPost[]> {
  if (!projectId) return []
  try {
    const posts = await client.fetch(relatedGetawaysQuery, {
      slug,
      destinationSlug: destinationSlug ?? '',
    })
    return attachActiveSponsorships(posts)
  } catch {
    return []
  }
}

export async function getDestinationsWithGetaways(): Promise<GetawayDestination[]> {
  if (!projectId || projectId === 'your_project_id') return []
  try {
    return await client.fetch(destinationsWithGetawaysQuery)
  } catch {
    return []
  }
}

export async function getJournalSettings(): Promise<JournalSettings | null> {
  if (!projectId || projectId === 'your_project_id') return null
  try {
    return await client.fetch(journalSettingsQuery, { id: JOURNAL_SETTINGS_ID })
  } catch {
    return null
  }
}

export async function getGetawaysSettings(): Promise<GetawaysSettings | null> {
  if (!projectId || projectId === 'your_project_id') return null
  try {
    return await client.fetch(getawaysSettingsQuery, { id: GETAWAYS_SETTINGS_ID })
  } catch {
    return null
  }
}

export async function getJournalLandingData(): Promise<JournalLandingData> {
  const [posts, categories, settings, campaigns] = await Promise.all([
    getPosts(),
    getCategoriesWithPosts(),
    getJournalSettings(),
    getApprovedCampaigns(),
  ])

  const postsWithSponsorship = await attachActiveSponsorships(posts, campaigns)
  const byId = new Map(postsWithSponsorship.map((post) => [post._id, post]))

  const hydrate = (post?: JournalPost | null) => (post?._id ? byId.get(post._id) || post : null)

  const configuredLead = hydrate(settings?.leadFeatured)
  const configuredSecondary = uniquePosts((settings?.secondaryFeatured || []).map(hydrate)).filter(
    (post) => post._id !== configuredLead?._id,
  )

  const fallbackPool = postsWithSponsorship.filter((post) => post._id !== configuredLead?._id)
  const lead = configuredLead || postsWithSponsorship[0] || null
  const secondary =
    configuredSecondary.length > 0
      ? configuredSecondary.slice(0, 2)
      : fallbackPool.filter((post) => post._id !== lead?._id).slice(0, 2)

  const featuredIds = new Set(
    [lead, ...secondary].filter(Boolean).map((post) => (post as JournalPost)._id),
  )
  const essentialConfigured = uniquePosts((settings?.essentialGuides || []).map(hydrate)).filter(
    (post) => !featuredIds.has(post._id),
  )
  const essentialGuides =
    essentialConfigured.length > 0
      ? essentialConfigured
      : postsWithSponsorship
          .filter(
            (post) =>
              !featuredIds.has(post._id) &&
              (post.isEvergreenGuide ||
                post.contentKind === 'guide' ||
                post.category?.slug === 'guides'),
          )
          .slice(0, 6)

  const reservedIds = new Set([
    ...featuredIds,
    ...essentialGuides.map((post) => post._id),
  ])
  const seasonalGuides: Array<{ post: JournalPost; label?: string }> = []
  for (const entry of settings?.seasonalGuides || []) {
    const article = hydrate(entry.article)
    if (!article) continue
    if (reservedIds.has(article._id)) continue
    if (!isWithinEditorialWindow(entry.startsAt, entry.endsAt)) continue
    seasonalGuides.push({ post: article, label: entry.label })
    reservedIds.add(article._id)
  }

  return {
    posts: postsWithSponsorship,
    categories,
    featured: { lead, secondary },
    essentialGuides,
    seasonalGuides,
    commercialCta: resolveCta(settings, 'journal'),
    introHeading: settings?.introHeading?.trim() || 'The Journal',
    introCopy: settings?.introCopy?.trim() || DEFAULT_JOURNAL_INTRO,
  }
}

export async function getGetawaysLandingData(): Promise<GetawaysLandingData> {
  const [posts, destinations, settings, campaigns] = await Promise.all([
    getGetaways(),
    getDestinationsWithGetaways(),
    getGetawaysSettings(),
    getApprovedCampaigns(),
  ])

  const postsWithSponsorship = await attachActiveSponsorships(posts, campaigns)
  const byId = new Map(postsWithSponsorship.map((post) => [post._id, post]))
  const hydrate = (post?: JournalPost | null) => (post?._id ? byId.get(post._id) || post : null)

  const configuredLead = hydrate(settings?.leadFeatured)
  const featured = configuredLead || postsWithSponsorship[0] || null
  const supporting = uniquePosts((settings?.secondaryFeatured || []).map(hydrate))
    .filter((post) => post._id !== featured?._id)
    .slice(0, 2)

  return {
    posts: postsWithSponsorship,
    destinations,
    featured,
    supporting,
    commercialCta: resolveCta(settings, 'getaways'),
    introHeading: settings?.introHeading?.trim() || 'Getaways',
    introCopy: settings?.introCopy?.trim() || DEFAULT_GETAWAYS_INTRO,
  }
}

export function resolveRelatedArticles(input: {
  current: JournalPost
  manual?: JournalPost[] | null
  fallback: JournalPost[]
  limit?: number
}): JournalPost[] {
  const limit = input.limit ?? 3
  return uniquePosts([...(input.manual || []), ...input.fallback])
    .filter((post) => post._id !== input.current._id)
    .slice(0, limit)
}


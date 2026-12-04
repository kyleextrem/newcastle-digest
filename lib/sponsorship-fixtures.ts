import type { ActiveSponsorship, CommercialCampaignRecord } from '@/lib/sponsorship'
import { resolveActiveSponsorship } from '@/lib/sponsorship'

/** Local-only fixtures. Never publish these advertisers or campaigns to production Sanity. */
export const FIXTURE_NOW = new Date('2026-06-15T02:00:00.000Z')

const activeAdvertiser = {
  _id: 'fixture-adv-harbour',
  name: 'Harbour Centre',
  status: 'active' as const,
  website: 'https://example.com/harbour-centre',
  shortDescription: 'Shopping and dining on the harbour.',
}

const minimalAdvertiser = {
  _id: 'fixture-adv-minimal',
  name: 'Hunter Escape Co',
  status: 'active' as const,
  website: 'https://example.com/hunter-escape',
}

const inactiveAdvertiser = {
  _id: 'fixture-adv-inactive',
  name: 'Closed Retailer',
  status: 'inactive' as const,
}

function campaign(
  overrides: Partial<CommercialCampaignRecord> & Pick<CommercialCampaignRecord, '_id' | 'campaignId' | 'campaignType' | 'placementType'>,
): CommercialCampaignRecord {
  return {
    title: overrides.title || overrides.campaignId,
    approvalStatus: 'approved',
    paused: false,
    startsAt: '2026-01-01T00:00:00.000Z',
    endsAt: '2026-12-31T23:59:59.000Z',
    advertiser: activeAdvertiser,
    ...overrides,
  }
}

export const sponsorshipFixtures: CommercialCampaignRecord[] = [
  campaign({
    _id: 'fixture-guide-active',
    title: 'Markets Guide presenting partner',
    campaignId: 'fixture-markets-guide-2026',
    campaignType: 'guide-sponsorship',
    placementType: 'presenting-partner',
    targetArticleIds: ['fixture-post-markets'],
    headline: 'Presented in partnership with',
    promotionalDescription: 'Discover more local shopping at Harbour Centre.',
    ctaLabel: 'Explore Harbour Centre',
    ctaUrl: 'https://example.com/harbour-centre',
  }),
  campaign({
    _id: 'fixture-category-active',
    title: 'Food & Drink category sponsor',
    campaignId: 'fixture-food-drink-2026',
    campaignType: 'category-sponsorship',
    placementType: 'category-sponsor',
    targetCategoryId: 'fixture-cat-food',
    targetCategorySlug: 'food-drink',
    promotionalDescription: 'A month of Food & Drink stories, presented by Harbour Centre.',
    ctaLabel: 'See what’s on',
    ctaUrl: 'https://example.com/harbour-centre/eat',
  }),
  campaign({
    _id: 'fixture-getaways-active',
    title: 'Hunter Valley getaway partnership',
    campaignId: 'fixture-hunter-getaway-2026',
    campaignType: 'getaways-partnership',
    placementType: 'getaways-partnership',
    targetArticleIds: ['fixture-post-hunter'],
    advertiser: minimalAdvertiser,
    // Minimal creative: name + website only, no logo/description/creative image.
  }),
  campaign({
    _id: 'fixture-expired',
    title: 'Expired markets sponsorship',
    campaignId: 'fixture-markets-expired',
    campaignType: 'guide-sponsorship',
    placementType: 'presenting-partner',
    targetArticleIds: ['fixture-post-markets'],
    startsAt: '2025-01-01T00:00:00.000Z',
    endsAt: '2025-12-31T23:59:59.000Z',
    promotionalDescription: 'This campaign should never render.',
  }),
  campaign({
    _id: 'fixture-future',
    title: 'Future guide sponsorship',
    campaignId: 'fixture-markets-future',
    campaignType: 'guide-sponsorship',
    placementType: 'presenting-partner',
    targetArticleIds: ['fixture-post-markets'],
    startsAt: '2027-01-01T00:00:00.000Z',
    endsAt: '2027-06-01T00:00:00.000Z',
  }),
  campaign({
    _id: 'fixture-paused',
    title: 'Paused category sponsorship',
    campaignId: 'fixture-food-paused',
    campaignType: 'category-sponsorship',
    placementType: 'category-sponsor',
    targetCategorySlug: 'food-drink',
    paused: true,
  }),
  campaign({
    _id: 'fixture-draft',
    title: 'Unapproved draft campaign',
    campaignId: 'fixture-draft-campaign',
    campaignType: 'sponsored-article',
    placementType: 'sponsored-article',
    approvalStatus: 'draft',
    targetArticleIds: ['fixture-post-cafe'],
  }),
  campaign({
    _id: 'fixture-inactive-advertiser',
    title: 'Inactive advertiser campaign',
    campaignId: 'fixture-inactive-adv',
    campaignType: 'guide-sponsorship',
    placementType: 'presenting-partner',
    targetArticleIds: ['fixture-post-gig'],
    advertiser: inactiveAdvertiser,
  }),
]

export type FixtureDemoCase = {
  id: string
  title: string
  summary: string
  articleId: string
  contentSection: 'journal' | 'getaways'
  categoryId?: string
  categorySlug?: string
  isPaidContent?: boolean
  paidContentLabel?: string
  sponsorship: ActiveSponsorship | null
}

export function buildSponsorshipFixtureDemos(now: Date = FIXTURE_NOW): FixtureDemoCase[] {
  const resolve = (articleId: string, category?: { id?: string; slug?: string }) =>
    resolveActiveSponsorship({
      articleId,
      categoryId: category?.id,
      categorySlug: category?.slug,
      campaigns: sponsorshipFixtures,
      now,
    })

  return [
    {
      id: 'guide',
      title: 'Individually sponsored editorial guide',
      summary: 'Active presenting-partner campaign on the Markets Guide.',
      articleId: 'fixture-post-markets',
      contentSection: 'journal',
      sponsorship: resolve('fixture-post-markets'),
    },
    {
      id: 'category',
      title: 'Category sponsorship',
      summary: 'Active Food & Drink category campaign on a standard editorial article.',
      articleId: 'fixture-post-cafe',
      contentSection: 'journal',
      categoryId: 'fixture-cat-food',
      categorySlug: 'food-drink',
      sponsorship: resolve('fixture-post-cafe', { id: 'fixture-cat-food', slug: 'food-drink' }),
    },
    {
      id: 'getaways',
      title: 'Sponsored Getaways article',
      summary: 'Active Getaways partnership with minimal optional creative fields.',
      articleId: 'fixture-post-hunter',
      contentSection: 'getaways',
      sponsorship: resolve('fixture-post-hunter'),
    },
    {
      id: 'expired',
      title: 'Expired campaign',
      summary: 'Only an expired Markets campaign exists for this article, so nothing should render.',
      articleId: 'fixture-post-expired-only',
      contentSection: 'journal',
      sponsorship: resolveActiveSponsorship({
        articleId: 'fixture-post-expired-only',
        campaigns: sponsorshipFixtures.filter((campaign) => campaign._id === 'fixture-expired'),
        now,
      }),
    },
    {
      id: 'minimal',
      title: 'Minimal creative fields',
      summary: 'Same Getaways partnership rendered with advertiser name and website only.',
      articleId: 'fixture-post-hunter',
      contentSection: 'getaways',
      sponsorship: resolve('fixture-post-hunter'),
    },
    {
      id: 'precedence',
      title: 'Article-over-category precedence',
      summary: 'Markets Guide also sits in a category with an active sponsor; the article campaign wins.',
      articleId: 'fixture-post-markets',
      contentSection: 'journal',
      categorySlug: 'food-drink',
      sponsorship: resolve('fixture-post-markets', { slug: 'food-drink' }),
    },
  ]
}

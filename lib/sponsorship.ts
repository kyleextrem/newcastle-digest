import { isWithinEditorialWindow } from '@/lib/editorial-dates'
import type { SanityImage } from '@/lib/sanity'

export type CampaignType =
  | 'guide-sponsorship'
  | 'category-sponsorship'
  | 'sponsored-article'
  | 'getaways-partnership'

export type PlacementType =
  | 'presenting-partner'
  | 'category-sponsor'
  | 'sponsored-article'
  | 'getaways-partnership'

export type CampaignApprovalStatus = 'draft' | 'approved' | 'completed'

export type SponsorAdvertiser = {
  _id: string
  name: string
  slug?: string
  status?: 'active' | 'inactive'
  website?: string
  shortDescription?: string
  logo?: SanityImage
}

export type CommercialCampaignRecord = {
  _id: string
  title: string
  campaignId: string
  campaignType: CampaignType
  placementType: PlacementType
  approvalStatus: CampaignApprovalStatus
  paused?: boolean
  startsAt: string
  endsAt: string
  headline?: string
  promotionalDescription?: string
  creative?: SanityImage
  ctaLabel?: string
  ctaUrl?: string
  advertiser?: SponsorAdvertiser
  targetArticleIds?: string[]
  targetCategoryId?: string
  targetCategorySlug?: string
}

export type ActiveSponsorship = {
  campaignId: string
  campaignDocumentId: string
  campaignType: CampaignType
  placementType: PlacementType
  advertiserId: string
  advertiserName: string
  advertiserLogo?: SanityImage
  headline: string
  description?: string
  creative?: SanityImage
  ctaLabel?: string
  ctaUrl?: string
  source: 'article' | 'category'
}

export type ExclusiveCampaignCandidate = {
  _id: string
  title?: string
  campaignType: CampaignType
  approvalStatus?: CampaignApprovalStatus
  paused?: boolean
  startsAt: string
  endsAt: string
  targetArticleIds?: string[]
  targetCategoryId?: string
  targetCategorySlug?: string
}

const PLACEMENT_PRIORITY: Record<PlacementType, number> = {
  'sponsored-article': 0,
  'presenting-partner': 1,
  'getaways-partnership': 2,
  'category-sponsor': 3,
}

const ARTICLE_EXCLUSIVE_TYPES: CampaignType[] = [
  'guide-sponsorship',
  'sponsored-article',
  'getaways-partnership',
]

function windowsOverlap(startsAt: string, endsAt: string, otherStartsAt: string, otherEndsAt: string) {
  const start = Date.parse(startsAt)
  const end = Date.parse(endsAt)
  const otherStart = Date.parse(otherStartsAt)
  const otherEnd = Date.parse(otherEndsAt)
  if (![start, end, otherStart, otherEnd].every(Number.isFinite)) return false
  return start <= otherEnd && end >= otherStart
}

function isCompetingCampaign(campaign: Pick<CommercialCampaignRecord, 'approvalStatus' | 'paused'>) {
  if (campaign.paused) return false
  if (campaign.approvalStatus === 'draft' || campaign.approvalStatus === 'completed') return false
  return true
}

export function isCampaignPubliclyVisible(
  campaign: Pick<
    CommercialCampaignRecord,
    'approvalStatus' | 'paused' | 'startsAt' | 'endsAt' | 'advertiser'
  >,
  now: Date = new Date(),
): boolean {
  if (campaign.approvalStatus !== 'approved') return false
  if (campaign.paused) return false
  if (campaign.advertiser?.status === 'inactive') return false
  if (!campaign.advertiser?.name) return false
  return isWithinEditorialWindow(campaign.startsAt, campaign.endsAt, now)
}

function toActiveSponsorship(
  campaign: CommercialCampaignRecord,
  source: 'article' | 'category',
): ActiveSponsorship | null {
  if (!isCampaignPubliclyVisible(campaign)) return null
  const advertiser = campaign.advertiser
  if (!advertiser) return null

  const ctaUrl = campaign.ctaUrl || advertiser.website
  const description = campaign.promotionalDescription || advertiser.shortDescription

  return {
    campaignId: campaign.campaignId,
    campaignDocumentId: campaign._id,
    campaignType: campaign.campaignType,
    placementType: campaign.placementType,
    advertiserId: advertiser._id,
    advertiserName: advertiser.name,
    advertiserLogo: advertiser.logo,
    headline: campaign.headline || 'Presented in partnership with',
    description: description || undefined,
    creative: campaign.creative,
    ctaLabel: ctaUrl ? campaign.ctaLabel || 'Explore more' : undefined,
    ctaUrl: ctaUrl || undefined,
    source,
  }
}

/**
 * Individual article / guide sponsorships take precedence over category sponsorships.
 * Among equal sources, prefer sponsored-article, then presenting-partner, then getaways, then category.
 */
export function resolveActiveSponsorship(input: {
  articleId: string
  categoryId?: string
  categorySlug?: string
  campaigns: CommercialCampaignRecord[]
  now?: Date
}): ActiveSponsorship | null {
  const now = input.now ?? new Date()
  const visible = input.campaigns.filter((campaign) => isCampaignPubliclyVisible(campaign, now))

  const articleMatches = visible.filter((campaign) =>
    (campaign.targetArticleIds || []).includes(input.articleId),
  )
  const categoryMatches = visible.filter((campaign) => {
    if (campaign.campaignType !== 'category-sponsorship') return false
    if (input.categoryId && campaign.targetCategoryId === input.categoryId) return true
    if (input.categorySlug && campaign.targetCategorySlug === input.categorySlug) return true
    return false
  })

  const ranked = [
    ...articleMatches.map((campaign) => ({ campaign, source: 'article' as const })),
    ...categoryMatches.map((campaign) => ({ campaign, source: 'category' as const })),
  ].sort((a, b) => {
    if (a.source !== b.source) return a.source === 'article' ? -1 : 1
    return PLACEMENT_PRIORITY[a.campaign.placementType] - PLACEMENT_PRIORITY[b.campaign.placementType]
  })

  for (const entry of ranked) {
    const active = toActiveSponsorship(entry.campaign, entry.source)
    if (active) return active
  }

  return null
}

/**
 * Exclusive conflicts for Studio validation and editorial warnings.
 * Category sponsorships conflict when they share a category and overlapping windows.
 * Article-targeted campaigns conflict when they share a target article and overlapping windows.
 */
export function findOverlappingExclusiveCampaigns(
  campaigns: CommercialCampaignRecord[],
  candidate: ExclusiveCampaignCandidate,
): CommercialCampaignRecord[] {
  const start = Date.parse(candidate.startsAt)
  const end = Date.parse(candidate.endsAt)
  if (!Number.isFinite(start) || !Number.isFinite(end)) return []

  return campaigns.filter((campaign) => {
    if (campaign._id === candidate._id) return false
    if (!isCompetingCampaign(campaign)) return false
    if (!windowsOverlap(candidate.startsAt, candidate.endsAt, campaign.startsAt, campaign.endsAt)) {
      return false
    }

    if (candidate.campaignType === 'category-sponsorship') {
      if (campaign.campaignType !== 'category-sponsorship') return false
      return Boolean(
        (candidate.targetCategoryId && campaign.targetCategoryId === candidate.targetCategoryId) ||
          (candidate.targetCategorySlug &&
            campaign.targetCategorySlug === candidate.targetCategorySlug),
      )
    }

    if (!ARTICLE_EXCLUSIVE_TYPES.includes(candidate.campaignType)) return false
    if (!ARTICLE_EXCLUSIVE_TYPES.includes(campaign.campaignType)) return false

    const candidateArticles = new Set(candidate.targetArticleIds || [])
    if (candidateArticles.size === 0) return false
    return (campaign.targetArticleIds || []).some((id) => candidateArticles.has(id))
  })
}

export function describeExclusiveOverlap(
  overlaps: Array<Pick<CommercialCampaignRecord, 'title' | 'campaignId'>>,
): string {
  if (overlaps.length === 0) return ''
  const labels = overlaps.map((campaign) => campaign.title || campaign.campaignId || 'another campaign')
  return `Overlaps an exclusive campaign: ${labels.join(', ')}. Pause, complete or change dates/targets before approving.`
}

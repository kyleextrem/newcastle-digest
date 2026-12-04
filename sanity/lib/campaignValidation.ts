import {
  describeExclusiveOverlap,
  findOverlappingExclusiveCampaigns,
  type CampaignType,
  type CommercialCampaignRecord,
} from '../../lib/sponsorship'

type ValidationContext = {
  document?: {
    _id?: string
    title?: string
    campaignType?: CampaignType
    approvalStatus?: 'draft' | 'approved' | 'completed'
    paused?: boolean
    startsAt?: string
    endsAt?: string
    targetArticles?: Array<{ _ref?: string }>
    targetCategory?: { _ref?: string }
  }
  getClient?: (options: { apiVersion: string }) => {
    fetch: <T>(query: string, params?: Record<string, unknown>) => Promise<T>
  }
}

function publishedId(id?: string) {
  if (!id) return 'missing-id'
  return id.replace(/^drafts\./, '')
}

export async function validateExclusiveCampaignOverlap(
  context: ValidationContext,
): Promise<true | string> {
  const document = context.document
  if (!document?.campaignType || !document.startsAt || !document.endsAt) return true
  if (!context.getClient) return true

  const client = context.getClient({ apiVersion: '2025-01-01' })
  const others = await client.fetch<CommercialCampaignRecord[]>(
    `*[
      _type == "commercialCampaign" &&
      _id != $draftId &&
      _id != $publishedId &&
      defined(startsAt) &&
      defined(endsAt)
    ]{
      _id,
      title,
      "campaignId": campaignId.current,
      campaignType,
      placementType,
      approvalStatus,
      paused,
      startsAt,
      endsAt,
      "targetArticleIds": targetArticles[]._ref,
      "targetCategoryId": targetCategory._ref,
      "targetCategorySlug": targetCategory->slug.current
    }`,
    {
      draftId: document._id || 'missing-id',
      publishedId: publishedId(document._id),
    },
  )

  const overlaps = findOverlappingExclusiveCampaigns(others, {
    _id: publishedId(document._id),
    title: document.title,
    campaignType: document.campaignType,
    approvalStatus: document.approvalStatus,
    paused: document.paused,
    startsAt: document.startsAt,
    endsAt: document.endsAt,
    targetArticleIds: (document.targetArticles || [])
      .map((item) => item._ref)
      .filter((id): id is string => Boolean(id)),
    targetCategoryId: document.targetCategory?._ref,
  })

  if (overlaps.length === 0) return true
  return describeExclusiveOverlap(overlaps)
}

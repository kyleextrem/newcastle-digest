import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  buildSponsorshipFixtureDemos,
  FIXTURE_NOW,
  sponsorshipFixtures,
} from './sponsorship-fixtures'
import {
  findOverlappingExclusiveCampaigns,
  isCampaignPubliclyVisible,
  resolveActiveSponsorship,
  type CommercialCampaignRecord,
} from './sponsorship'

const advertiser = {
  _id: 'adv-1',
  name: 'Harbour Centre',
  status: 'active' as const,
}

function campaign(overrides: Partial<CommercialCampaignRecord> = {}): CommercialCampaignRecord {
  return {
    _id: 'camp-1',
    title: 'Markets Guide partner',
    campaignId: 'markets-guide-harbour',
    campaignType: 'guide-sponsorship',
    placementType: 'presenting-partner',
    approvalStatus: 'approved',
    paused: false,
    startsAt: '2026-01-01T00:00:00.000Z',
    endsAt: '2027-01-01T00:00:00.000Z',
    advertiser,
    targetArticleIds: ['post-markets'],
    ...overrides,
  }
}

describe('campaign lifecycle visibility', () => {
  const now = new Date('2026-06-01T00:00:00.000Z')

  it('shows only approved, unpaused, in-window campaigns with active advertisers', () => {
    assert.equal(isCampaignPubliclyVisible(campaign(), now), true)
  })

  it('hides future campaigns', () => {
    assert.equal(
      isCampaignPubliclyVisible(
        campaign({ startsAt: '2026-07-01T00:00:00.000Z', endsAt: '2026-08-01T00:00:00.000Z' }),
        now,
      ),
      false,
    )
  })

  it('hides expired campaigns', () => {
    assert.equal(
      isCampaignPubliclyVisible(campaign({ endsAt: '2026-02-01T00:00:00.000Z' }), now),
      false,
    )
  })

  it('hides paused campaigns', () => {
    assert.equal(isCampaignPubliclyVisible(campaign({ paused: true }), now), false)
  })

  it('hides unapproved campaigns', () => {
    assert.equal(isCampaignPubliclyVisible(campaign({ approvalStatus: 'draft' }), now), false)
    assert.equal(isCampaignPubliclyVisible(campaign({ approvalStatus: 'completed' }), now), false)
  })

  it('hides inactive advertisers', () => {
    assert.equal(
      isCampaignPubliclyVisible(
        campaign({ advertiser: { ...advertiser, status: 'inactive' } }),
        now,
      ),
      false,
    )
  })
})

describe('resolveActiveSponsorship', () => {
  it('prefers an article sponsorship over a category sponsorship', () => {
    const now = new Date('2026-06-01T00:00:00.000Z')
    const active = resolveActiveSponsorship({
      articleId: 'post-markets',
      categoryId: 'cat-guides',
      categorySlug: 'guides',
      now,
      campaigns: [
        campaign({
          _id: 'camp-category',
          campaignId: 'guides-category',
          campaignType: 'category-sponsorship',
          placementType: 'category-sponsor',
          targetArticleIds: [],
          targetCategoryId: 'cat-guides',
          targetCategorySlug: 'guides',
          advertiser: { _id: 'adv-2', name: 'Category Co', status: 'active' },
        }),
        campaign(),
      ],
    })

    assert.equal(active?.campaignId, 'markets-guide-harbour')
    assert.equal(active?.source, 'article')
    assert.equal(active?.advertiserName, 'Harbour Centre')
  })

  it('falls back to a category sponsorship when no article campaign matches', () => {
    const now = new Date('2026-06-01T00:00:00.000Z')
    const active = resolveActiveSponsorship({
      articleId: 'post-other',
      categorySlug: 'guides',
      now,
      campaigns: [
        campaign({
          campaignType: 'category-sponsorship',
          placementType: 'category-sponsor',
          targetArticleIds: [],
          targetCategorySlug: 'guides',
        }),
      ],
    })

    assert.equal(active?.source, 'category')
    assert.equal(active?.placementType, 'category-sponsor')
  })
})

describe('exclusive overlaps', () => {
  it('flags overlapping exclusive category sponsorships', () => {
    const existing = [
      campaign({
        _id: 'camp-a',
        campaignType: 'category-sponsorship',
        placementType: 'category-sponsor',
        targetCategoryId: 'cat-food',
        startsAt: '2026-01-01T00:00:00.000Z',
        endsAt: '2026-03-01T00:00:00.000Z',
      }),
    ]

    const overlaps = findOverlappingExclusiveCampaigns(existing, {
      _id: 'camp-b',
      campaignType: 'category-sponsorship',
      targetCategoryId: 'cat-food',
      startsAt: '2026-02-01T00:00:00.000Z',
      endsAt: '2026-04-01T00:00:00.000Z',
    })

    assert.equal(overlaps.length, 1)
    assert.equal(overlaps[0]?._id, 'camp-a')
  })

  it('flags overlapping exclusive article sponsorships', () => {
    const existing = [
      campaign({
        _id: 'camp-guide',
        campaignType: 'guide-sponsorship',
        placementType: 'presenting-partner',
        targetArticleIds: ['post-markets'],
      }),
    ]

    const overlaps = findOverlappingExclusiveCampaigns(existing, {
      _id: 'camp-second',
      campaignType: 'sponsored-article',
      targetArticleIds: ['post-markets'],
      startsAt: '2026-06-01T00:00:00.000Z',
      endsAt: '2026-07-01T00:00:00.000Z',
    })

    assert.equal(overlaps.length, 1)
    assert.equal(overlaps[0]?._id, 'camp-guide')
  })

  it('ignores draft and paused campaigns when checking exclusivity', () => {
    const existing = [
      campaign({
        _id: 'camp-draft',
        approvalStatus: 'draft',
        campaignType: 'category-sponsorship',
        placementType: 'category-sponsor',
        targetCategoryId: 'cat-food',
      }),
      campaign({
        _id: 'camp-paused',
        paused: true,
        campaignType: 'category-sponsorship',
        placementType: 'category-sponsor',
        targetCategoryId: 'cat-food',
      }),
    ]

    const overlaps = findOverlappingExclusiveCampaigns(existing, {
      _id: 'camp-new',
      campaignType: 'category-sponsorship',
      targetCategoryId: 'cat-food',
      startsAt: '2026-01-01T00:00:00.000Z',
      endsAt: '2026-02-01T00:00:00.000Z',
    })

    assert.equal(overlaps.length, 0)
  })
})

describe('local sponsorship fixtures', () => {
  it('covers guide, category, getaways, expired and minimal creative cases', () => {
    const demos = buildSponsorshipFixtureDemos(FIXTURE_NOW)
    const byId = Object.fromEntries(demos.map((demo) => [demo.id, demo]))

    assert.equal(byId.guide?.sponsorship?.campaignId, 'fixture-markets-guide-2026')
    assert.equal(byId.category?.sponsorship?.campaignId, 'fixture-food-drink-2026')
    assert.equal(byId.category?.sponsorship?.source, 'category')
    assert.equal(byId.getaways?.sponsorship?.campaignId, 'fixture-hunter-getaway-2026')
    assert.equal(byId.getaways?.sponsorship?.description, undefined)
    assert.equal(byId.getaways?.sponsorship?.creative, undefined)
    assert.equal(byId.expired?.sponsorship, null)
    assert.equal(byId.minimal?.sponsorship?.advertiserName, 'Hunter Escape Co')
    assert.equal(byId.precedence?.sponsorship?.source, 'article')
    assert.equal(sponsorshipFixtures.length >= 8, true)
  })
})

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  GETAWAYS_PURPOSE_COPY,
  GETAWAYS_SEO_DESCRIPTION,
  GETAWAYS_SEO_TITLE,
  GETAWAYS_UTM,
  getawaysLandingJsonLd,
  getawaysOgImage,
} from './getaways-seo'

describe('getaways SEO helpers', () => {
  it('keeps the approved landing SEO title and description', () => {
    assert.match(GETAWAYS_SEO_TITLE, /Weekend Getaways/)
    assert.match(GETAWAYS_SEO_TITLE, /Newcastle NSW/)
    assert.match(GETAWAYS_SEO_DESCRIPTION, /Newcastle Airport/)
    assert.match(GETAWAYS_PURPOSE_COPY, /travel vertical/)
  })

  it('builds CollectionPage and BreadcrumbList JSON-LD without invented ratings', () => {
    const schemas = getawaysLandingJsonLd({
      title: GETAWAYS_SEO_TITLE,
      description: GETAWAYS_SEO_DESCRIPTION,
      items: [
        {
          name: 'Hunter Valley weekend',
          url: 'https://www.newcastledigest.com/getaways/hunter-valley-weekend-from-newcastle',
        },
      ],
    })

    assert.equal(schemas.collection['@type'], 'CollectionPage')
    assert.equal(schemas.breadcrumb['@type'], 'BreadcrumbList')
    assert.equal(
      // @ts-expect-error test shape
      schemas.collection.mainEntity.itemListElement[0].url,
      'https://www.newcastledigest.com/getaways/hunter-valley-weekend-from-newcastle',
    )
    assert.equal('aggregateRating' in schemas.collection, false)
  })

  it('falls back to the default OG image when no cover exists', () => {
    assert.equal(getawaysOgImage(null), '/opengraph-image')
    assert.equal(getawaysOgImage('https://cdn.example/cover.jpg'), 'https://cdn.example/cover.jpg')
  })

  it('exports stable Getaways UTM defaults', () => {
    assert.equal(GETAWAYS_UTM.newsletter.utm_source, 'newsletter')
    assert.equal(GETAWAYS_UTM.instagram.utm_source, 'instagram')
    assert.equal(GETAWAYS_UTM.newsletter.utm_campaign, 'getaways')
  })
})

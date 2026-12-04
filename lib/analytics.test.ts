import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import {
  sanitizePageLocation,
  trackGetawaysBookingClick,
  trackSponsorClick,
  trackSponsorImpression,
} from './analytics'

describe('sanitizePageLocation', () => {
  it('removes the email query param and any value that contains @', () => {
    const sanitized = sanitizePageLocation(
      'https://www.newcastledigest.com/thank-you?src=subscribe_page&email=ada%40example.com&ref=ada@example.com&utm=weekly',
    )
    const url = new URL(sanitized)
    assert.equal(url.searchParams.get('src'), 'subscribe_page')
    assert.equal(url.searchParams.get('utm'), 'weekly')
    assert.equal(url.searchParams.has('email'), false)
    assert.equal(url.searchParams.has('ref'), false)
    assert.equal(sanitized.includes('email='), false)
    assert.equal(sanitized.includes('@'), false)
  })

  it('leaves a clean page location unchanged aside from URL normalisation', () => {
    const sanitized = sanitizePageLocation(
      'https://www.newcastledigest.com/journal/spring-guide?src=homepage',
    )
    assert.equal(sanitized, 'https://www.newcastledigest.com/journal/spring-guide?src=homepage')
  })
})

describe('sponsorship analytics events', () => {
  const events: Array<{ name: string; params?: Record<string, unknown> }> = []

  afterEach(() => {
    events.length = 0
    // @ts-expect-error test cleanup
    delete globalThis.window
  })

  function installWindow() {
    // @ts-expect-error test shim
    globalThis.window = {
      dataLayer: [],
      gtag(...args: unknown[]) {
        if (args[0] === 'event') {
          events.push({
            name: String(args[1]),
            params: args[2] as Record<string, unknown> | undefined,
          })
        }
      },
    }
  }

  it('records sponsor impressions with campaign identifiers', () => {
    installWindow()
    trackSponsorImpression({
      campaign_id: 'fixture-markets-guide-2026',
      sponsor_id: 'fixture-adv-harbour',
      article_id: 'fixture-post-markets',
      placement_type: 'presenting-partner',
      content_section: 'journal',
    })

    assert.equal(events.length, 1)
    assert.equal(events[0]?.name, 'sponsor_impression')
    assert.equal(events[0]?.params?.campaign_id, 'fixture-markets-guide-2026')
    assert.equal(events[0]?.params?.sponsor_id, 'fixture-adv-harbour')
    assert.equal(events[0]?.params?.article_id, 'fixture-post-markets')
  })

  it('records sponsor clicks and Getaways referral clicks', () => {
    installWindow()
    trackSponsorClick({
      campaign_id: 'fixture-hunter-getaway-2026',
      sponsor_id: 'fixture-adv-minimal',
      article_id: 'fixture-post-hunter',
      placement_type: 'getaways-partnership',
      content_section: 'getaways',
      link_url: 'https://example.com/hunter-escape',
    })
    trackGetawaysBookingClick({
      article_id: 'fixture-post-hunter',
      link_type: 'booking',
      commercial: true,
    })

    assert.equal(events.map((event) => event.name).join(','), 'sponsor_click,getaways_booking_click')
    assert.equal(events[0]?.params?.campaign_id, 'fixture-hunter-getaway-2026')
    assert.equal(events[1]?.params?.link_type, 'booking')
    assert.equal(events[1]?.params?.commercial, true)
  })
})

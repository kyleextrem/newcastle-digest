import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'node:test'
import {
  contentGroupForPath,
  sanitizePageLocation,
  trackGetawaysBookingClick,
  trackGetawaysCategorySelect,
  trackGetawaysDestinationClick,
  trackGetawaysFinderInteract,
  trackGetawaysFinderResults,
  trackGetawaysFlightBookingClick,
  trackGetawaysFlightDestinationClick,
  trackGetawaysLocalDiscoveryClick,
  trackGetawaysTransportModeSelect,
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
    // @ts-expect-error test cleanup
    delete globalThis.document
  })

  function installWindow() {
    // @ts-expect-error test shim
    globalThis.document = { cookie: 'nd_consent=1%3A1%3A0%3A1796630000' }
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

  it('sends nothing without analytics consent', () => {
    installWindow()
    // @ts-expect-error test shim
    globalThis.document = { cookie: 'nd_consent=1%3A0%3A1%3A1796630000' }
    trackSponsorImpression({
      campaign_id: 'fixture-markets-guide-2026',
      sponsor_id: 'fixture-adv-harbour',
      article_id: 'fixture-post-markets',
      placement_type: 'presenting-partner',
      content_section: 'journal',
    })
    // @ts-expect-error test shim
    globalThis.document = { cookie: '' }
    trackSponsorImpression({
      campaign_id: 'fixture-markets-guide-2026',
      sponsor_id: 'fixture-adv-harbour',
      article_id: 'fixture-post-markets',
      placement_type: 'presenting-partner',
      content_section: 'journal',
    })

    assert.equal(events.length, 0)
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
      article_slug: 'hunter-valley-weekend-from-newcastle',
      link_type: 'booking',
      link_role: 'affiliate',
      commercial: true,
      content_section: 'getaways',
    })

    assert.equal(events.map((event) => event.name).join(','), 'sponsor_click,getaways_booking_click')
    assert.equal(events[0]?.params?.campaign_id, 'fixture-hunter-getaway-2026')
    assert.equal(events[1]?.params?.link_type, 'booking')
    assert.equal(events[1]?.params?.link_role, 'affiliate')
    assert.equal(events[1]?.params?.commercial, true)
    assert.equal(events[1]?.params?.content_section, 'getaways')
  })
})

describe('contentGroupForPath', () => {
  it('maps Getaways, Journal and Work paths to stable content groups', () => {
    assert.equal(contentGroupForPath('/getaways'), 'getaways')
    assert.equal(contentGroupForPath('/getaways/hunter-valley-weekend-from-newcastle'), 'getaways')
    assert.equal(contentGroupForPath('/journal'), 'journal')
    assert.equal(contentGroupForPath('/journal/newcastle-markets-guide'), 'journal')
    assert.equal(contentGroupForPath('/work'), 'work')
    assert.equal(contentGroupForPath('/'), undefined)
  })
})

describe('getaways discovery analytics', () => {
  const events: Array<{ name: string; params?: Record<string, unknown> }> = []

  afterEach(() => {
    events.length = 0
    // @ts-expect-error test cleanup
    delete globalThis.window
    // @ts-expect-error test cleanup
    delete globalThis.document
  })

  function installWindow() {
    // @ts-expect-error test shim
    globalThis.document = { cookie: 'nd_consent=1%3A1%3A0%3A1796630000' }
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

  it('emits destination, category and finder events', () => {
    installWindow()
    trackGetawaysDestinationClick({
      destination_slug: 'hunter-valley',
      destination_title: 'Hunter Valley',
      placement: 'destination_discovery',
    })
    trackGetawaysCategorySelect({
      category_id: 'weekend-escapes',
      placement: 'escape_categories',
    })
    trackGetawaysFinderInteract({
      filter_name: 'drive_time',
      filter_value: 120,
      results_count: 2,
    })
    trackGetawaysFinderResults({
      drive_time: 120,
      duration: 'weekend',
      category: 'any',
      results_count: 2,
    })
    trackGetawaysLocalDiscoveryClick({
      article_id: 'post-markets',
      article_slug: 'newcastle-markets-guide',
      placement: 'backyard_lead',
    })
    trackGetawaysTransportModeSelect({
      transport_mode: 'fly',
      placement: 'finder',
    })
    trackGetawaysFlightDestinationClick({
      destination_slug: 'bali',
      destination_iata: 'DPS',
      placement: 'fly_away_lead',
    })
    trackGetawaysFlightBookingClick({
      destination_slug: 'bali',
      destination_iata: 'DPS',
      commercial: false,
    })

    assert.deepEqual(
      events.map((event) => event.name),
      [
        'getaways_destination_click',
        'getaways_category_select',
        'getaways_finder_interact',
        'getaways_finder_results',
        'getaways_local_discovery_click',
        'getaways_transport_mode_select',
        'getaways_flight_destination_click',
        'getaways_flight_booking_click',
      ],
    )
    assert.equal(events[0]?.params?.destination_slug, 'hunter-valley')
    assert.equal(events[1]?.params?.category_id, 'weekend-escapes')
    assert.equal(events[2]?.params?.filter_value, 120)
    assert.equal(events[3]?.params?.results_count, 2)
    assert.equal(events[4]?.params?.article_slug, 'newcastle-markets-guide')
    assert.equal(events[5]?.params?.transport_mode, 'fly')
    assert.equal(events[6]?.params?.destination_iata, 'DPS')
    assert.equal(events[7]?.params?.commercial, false)
  })
})

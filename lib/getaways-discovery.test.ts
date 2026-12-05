import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  buildDestinationCards,
  discoveryArticleHref,
  discoveryCategory,
  filterGetaways,
  getawayDriveMinutes,
  inferDurationBucket,
  parseDriveMinutes,
  postsForItineraries,
  postsForUniqueStays,
} from './getaways-discovery'
import {
  asFinderEligibleJournalPost,
  isEditorialGuideCurrent,
  localDiscoveryTheme,
} from './getaways-local-discovery'
import type { JournalPost } from './sanity'

function post(partial: Partial<JournalPost> & Pick<JournalPost, '_id' | 'title' | 'slug'>): JournalPost {
  return {
    publishedAt: '2026-01-01T00:00:00.000Z',
    excerpt: '',
    section: 'getaways',
    ...partial,
  }
}

describe('parseDriveMinutes', () => {
  it('prefers explicit minutes', () => {
    assert.equal(parseDriveMinutes('Approximately one hour', 75), 75)
  })

  it('parses common phrases', () => {
    assert.equal(parseDriveMinutes('Approximately one hour'), 60)
    assert.equal(parseDriveMinutes('About two hours'), 120)
    assert.equal(parseDriveMinutes('3 hours from Newcastle'), 180)
    assert.equal(parseDriveMinutes('90 minutes'), 90)
  })
})

describe('inferDurationBucket', () => {
  it('uses explicit travel.durationBucket', () => {
    assert.equal(
      inferDurationBucket(
        post({
          _id: '1',
          title: 'A',
          slug: 'a',
          tripType: 'outdoor',
          travel: { durationBucket: 'day-trip' },
        }),
      ),
      'day-trip',
    )
  })

  it('infers from trip type', () => {
    assert.equal(
      inferDurationBucket(post({ _id: '1', title: 'A', slug: 'a', tripType: 'day-trips' })),
      'day-trip',
    )
    assert.equal(
      inferDurationBucket(
        post({ _id: '2', title: 'B', slug: 'b', tripType: 'weekend-escapes' }),
      ),
      'weekend',
    )
  })
})

describe('filterGetaways', () => {
  const posts = [
    post({
      _id: 'hunter',
      title: 'Hunter weekend',
      slug: 'hunter',
      tripType: 'weekend-escapes',
      travel: {
        driveMinutes: 60,
        driveTimeFromNewcastle: 'One hour',
        durationBucket: 'weekend',
      },
    }),
    post({
      _id: 'port',
      title: 'Port day',
      slug: 'port',
      tripType: 'day-trips',
      travel: {
        driveMinutes: 50,
        durationBucket: 'day-trip',
      },
    }),
    post({
      _id: 'far',
      title: 'Far away',
      slug: 'far',
      tripType: 'outdoor',
      travel: {
        driveMinutes: 200,
        durationBucket: 'extended',
      },
    }),
    asFinderEligibleJournalPost(
      post({
        _id: 'markets',
        title: 'Markets',
        slug: 'newcastle-markets-guide',
        section: 'journal',
        category: { title: 'Guides', slug: 'guides' },
      }),
    ),
  ]

  it('filters by drive time, duration and category', () => {
    const results = filterGetaways(posts, {
      maxDriveMinutes: 120,
      duration: 'weekend',
      category: 'weekend-escapes',
    })
    assert.deepEqual(
      results.map((item) => item._id),
      ['hunter'],
    )
  })

  it('keeps posts within any distance when filter is 999', () => {
    const results = filterGetaways(posts, {
      maxDriveMinutes: 999,
      duration: 'any',
      category: 'any',
    })
    assert.equal(results.length, 4)
  })

  it('supports Stay local for curated Journal articles', () => {
    const results = filterGetaways(posts, {
      maxDriveMinutes: 0,
      duration: 'any',
      category: 'any',
    })
    assert.deepEqual(
      results.map((item) => item._id),
      ['markets'],
    )
    assert.equal(discoveryArticleHref(results[0]!), '/journal/newcastle-markets-guide')
    assert.equal(discoveryCategory(results[0]!), 'day-trips')
  })
})

describe('local discovery helpers', () => {
  it('maps journal themes without inventing titles', () => {
    assert.equal(
      localDiscoveryTheme({ slug: 'newcastle-markets-guide', title: 'Markets' }),
      'Local markets',
    )
    assert.equal(
      localDiscoveryTheme({ slug: 'dog-friendly-newcastle', title: 'Dog-friendly' }),
      'Beaches & outdoors',
    )
  })

  it('drops the spring school holidays guide after that season ends', () => {
    const spring = { slug: 'spring-school-holidays-newcastle-hunter-2026' }
    assert.equal(isEditorialGuideCurrent(spring, new Date('2026-10-01T00:00:00+11:00')), true)
    assert.equal(isEditorialGuideCurrent(spring, new Date('2026-12-05T00:00:00+11:00')), false)
    assert.equal(isEditorialGuideCurrent({ slug: 'newcastle-markets-guide' }), true)
  })
})

describe('destination and module helpers', () => {
  it('derives destination cards from posts when destination docs are empty', () => {
    const cards = buildDestinationCards({
      destinations: [],
      posts: [
        post({
          _id: '1',
          title: 'Hunter guide',
          slug: 'hunter-guide',
          travel: { destinationName: 'Hunter Valley', driveTimeFromNewcastle: 'One hour' },
        }),
      ],
    })
    assert.equal(cards.length, 1)
    assert.equal(cards[0]?.title, 'Hunter Valley')
    assert.equal(cards[0]?.postCount, 1)
  })

  it('selects unique stays and itinerary posts', () => {
    const posts = [
      post({
        _id: 'stay',
        title: 'Cabin',
        slug: 'cabin',
        tripType: 'unique-stays',
      }),
      post({
        _id: 'weekend',
        title: 'Weekend',
        slug: 'weekend',
        tripType: 'weekend-escapes',
        travel: { recommendedDuration: 'Two nights' },
      }),
    ]
    assert.equal(postsForUniqueStays(posts).length, 1)
    assert.equal(postsForItineraries(posts).length, 1)
    assert.equal(getawayDriveMinutes(posts[1]!), null)
  })
})

import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  filterFlightDestinations,
  resolveFlightDestinations,
  toFlightDestinationView,
} from './getaways-flights'
import {
  VERIFIED_NTL_FLIGHT_DESTINATIONS,
  activeFlightDestinations,
  featuredFlightDestinations,
} from './ntl-flight-destinations'

describe('NTL flight catalogue', () => {
  it('excludes suspended routes such as Cairns from active lists', () => {
    const active = activeFlightDestinations()
    assert.equal(
      active.some((destination) => destination.slug === 'cairns'),
      false,
    )
    assert.equal(
      VERIFIED_NTL_FLIGHT_DESTINATIONS.some(
        (destination) => destination.slug === 'cairns' && destination.routeStatus === 'suspended',
      ),
      true,
    )
  })

  it('marks Singapore as via-stop through Bali, not non-stop', () => {
    const singapore = VERIFIED_NTL_FLIGHT_DESTINATIONS.find(
      (destination) => destination.slug === 'singapore',
    )
    assert.ok(singapore)
    assert.equal(singapore.serviceType, 'via-stop')
    assert.equal(singapore.viaAirportIata, 'DPS')
  })

  it('returns featured active destinations for the landing module', () => {
    const featured = featuredFlightDestinations()
    assert.ok(featured.length >= 4)
    assert.equal(
      featured.every((destination) => destination.routeStatus === 'active'),
      true,
    )
  })
})

describe('flight destination filters', () => {
  const destinations = activeFlightDestinations().map(toFlightDestinationView)

  it('filters by maximum flight duration', () => {
    const results = filterFlightDestinations(destinations, {
      maxFlightMinutes: 90,
      scope: 'any',
      nonStopOnly: false,
      category: 'any',
    })
    assert.ok(results.every((destination) => destination.flightMinutes <= 90))
  })

  it('filters non-stop services only', () => {
    const results = filterFlightDestinations(destinations, {
      maxFlightMinutes: 999,
      scope: 'any',
      nonStopOnly: true,
      category: 'any',
    })
    assert.ok(results.every((destination) => destination.serviceType === 'non-stop'))
    assert.equal(
      results.some((destination) => destination.slug === 'singapore'),
      false,
    )
  })

  it('filters domestic vs international', () => {
    const international = filterFlightDestinations(destinations, {
      maxFlightMinutes: 999,
      scope: 'international',
      nonStopOnly: false,
      category: 'any',
    })
    assert.ok(international.every((destination) => destination.scope === 'international'))
    assert.ok(international.some((destination) => destination.slug === 'bali'))
  })

  it('filters by getaway category', () => {
    const outdoor = filterFlightDestinations(destinations, {
      maxFlightMinutes: 999,
      scope: 'any',
      nonStopOnly: false,
      category: 'outdoor',
    })
    assert.ok(outdoor.length > 0)
    assert.ok(outdoor.every((destination) => destination.escapeCategories.includes('outdoor')))
  })
})

describe('resolveFlightDestinations', () => {
  it('falls back to the verified catalogue when Sanity has no fly destinations', () => {
    const resolved = resolveFlightDestinations({
      sanityDestinations: [],
      posts: [],
    })
    assert.ok(resolved.length > 0)
    assert.equal(
      resolved.some((destination) => destination.slug === 'cairns'),
      false,
    )
  })
})

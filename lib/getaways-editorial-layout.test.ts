import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { editorialSlots } from './getaways-editorial-layout'

describe('editorialSlots', () => {
  it('keeps small collections photographic and large collections in a regular grid', () => {
    assert.deepEqual(editorialSlots(1), ['standard'])
    assert.deepEqual(editorialSlots(2), ['standard', 'standard'])
    assert.deepEqual(editorialSlots(3), ['overlay', 'standard', 'standard'])
    assert.equal(editorialSlots(6).length, 6)
    assert.ok(editorialSlots(6).every((slot) => slot === 'standard'))
    assert.equal(editorialSlots(12).length, 12)
    assert.ok(editorialSlots(12).every((slot) => slot === 'compact'))
    assert.equal(editorialSlots(30).length, 30)
    assert.ok(editorialSlots(30).every((slot) => slot === 'compact'))
  })
})

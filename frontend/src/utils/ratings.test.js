import test from 'node:test'
import assert from 'node:assert/strict'
import { ratingSummary } from './ratings.js'

test('ratingSummary has no average when there are no reviews', () => {
  assert.deepEqual(ratingSummary([]), {
    count: 0, average: null, distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  })
})

test('ratingSummary calculates the average and the distribution', () => {
  const s = ratingSummary([{ rating: 5 }, { rating: 4 }, { rating: 4 }])
  assert.equal(s.count, 3)
  assert.ok(Math.abs(s.average - 13 / 3) < 1e-9)
  assert.deepEqual(s.distribution, { 5: 1, 4: 2, 3: 0, 2: 0, 1: 0 })
})

test('ratingSummary ignores ratings outside 1 to 5', () => {
  const s = ratingSummary([{ rating: 5 }, { rating: 9 }])
  assert.equal(s.count, 1)
  assert.equal(s.average, 5)
})
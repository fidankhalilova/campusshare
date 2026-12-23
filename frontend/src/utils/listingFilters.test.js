import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanFilters, validateFilters, filtersToApiParams } from './listingFilters.js'

test('cleanFilters drops empty values and unknown keys, trims text', () => {
  assert.deepEqual(
    cleanFilters({ search: '  camera ', categoryId: '', minPrice: '', available: false, condition: 'good', junk: 1 }),
    { search: 'camera', condition: 'good' },
  )
})

test('available true is kept', () => {
  assert.deepEqual(cleanFilters({ available: true }), { available: true })
})

test('validateFilters: valid input has no errors', () => {
  assert.deepEqual(validateFilters({ minPrice: '1', maxPrice: '5.50', startDate: '2026-12-20', endDate: '2026-12-22' }), {})
})

test('validateFilters: bad price, range, days and dates', () => {
  assert.ok(validateFilters({ minPrice: 'abc' }).minPrice)
  assert.ok(validateFilters({ minPrice: '1.234' }).minPrice)
  assert.ok(validateFilters({ minPrice: '10', maxPrice: '5' }).maxPrice)
  assert.ok(validateFilters({ maxRentalDays: '0' }).maxRentalDays)
  assert.ok(validateFilters({ startDate: '2026-12-20' }).endDate)
  assert.ok(validateFilters({ endDate: '2026-12-20' }).startDate)
  assert.ok(validateFilters({ startDate: '2026-12-22', endDate: '2026-12-20' }).endDate)
})

test('filtersToApiParams converts AZN to qepik and renames available', () => {
  assert.deepEqual(
    filtersToApiParams({ search: 'cam', minPrice: '1', maxPrice: '19.99', available: true, maxRentalDays: '3',
      startDate: '2026-12-20', endDate: '2026-12-22' }),
    { search: 'cam', minPrice: 100, maxPrice: 1999, available: 'true', maxRentalDays: '3',
      startDate: '2026-12-20', endDate: '2026-12-22' },
  )
})

test('filtersToApiParams omits invalid parts instead of sending them', () => {
  const params = filtersToApiParams({ minPrice: '10', maxPrice: '5', startDate: '2026-12-20' })
  assert.deepEqual(params, { minPrice: 1000 })
})

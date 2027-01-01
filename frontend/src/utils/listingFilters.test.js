import test from 'node:test'
import assert from 'node:assert/strict'
import { buildListingQuery, cleanFilters, validateFilters, filtersToApiParams } from './listingFilters.js'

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

// --- buildListingQuery: the function usePaginatedListings uses to build the request ---

const emptyFilters = {
  search: '', categoryId: '', minPrice: '', maxPrice: '', available: '',
  condition: '', startDate: '', endDate: '', maxRentalDays: '',
}
const withFilters = (changes) => ({ ...emptyFilters, ...changes })

test('buildListingQuery sends only sort and order when no filter is set', () => {
  const { params, errors } = buildListingQuery(withFilters({}))
  assert.deepEqual(Object.keys(params).sort(), ['order', 'sort'])
  assert.deepEqual(errors, {})
})

test('buildListingQuery converts AZN prices to qepik', () => {
  const { params } = buildListingQuery(withFilters({ minPrice: '5', maxPrice: '400' }))
  assert.equal(params.minPrice, 500)
  assert.equal(params.maxPrice, 40000)
})

test('buildListingQuery does not send prices when min is above max', () => {
  const { params, errors } = buildListingQuery(withFilters({ minPrice: '10', maxPrice: '5' }))
  assert.ok(errors.price)
  assert.equal(params.minPrice, undefined)
  assert.equal(params.maxPrice, undefined)
})

test('buildListingQuery rejects negative and non-numeric prices', () => {
  assert.ok(buildListingQuery(withFilters({ minPrice: '-1' })).errors.price)
  assert.ok(buildListingQuery(withFilters({ maxPrice: 'abc' })).errors.price)
})

test('buildListingQuery does not send a date range with only one date', () => {
  const { params, errors } = buildListingQuery(withFilters({ startDate: '2027-01-10' }))
  assert.ok(errors.dates)
  assert.equal(params.startDate, undefined)
  assert.equal(params.endDate, undefined)
})

test('buildListingQuery rejects an end date before the start date', () => {
  const { params, errors } = buildListingQuery(withFilters({ startDate: '2027-01-10', endDate: '2027-01-05' }))
  assert.ok(errors.dates)
  assert.equal(params.startDate, undefined)
})

test('buildListingQuery splits the sort into field and order', () => {
  const { params } = buildListingQuery(withFilters({}), 'price:asc')
  assert.equal(params.sort, 'price')
  assert.equal(params.order, 'asc')
})
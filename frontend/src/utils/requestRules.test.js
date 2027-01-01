import test from 'node:test'
import assert from 'node:assert/strict'
import { findPeriod, validateRequest, estimateTotal, availabilityMessage } from './requestRules.js'

const listing = { quantity: 3, price: 1000, attributes: { maxRentalDays: 5 } }
const periods = [
  { id: 'avl-1', status: 'active', startDate: '2026-12-20', endDate: '2026-12-31' },
  { id: 'avl-2', status: 'inactive', startDate: '2027-01-01', endDate: '2027-01-31' },
]
const ctx = { listing, periods, today: '2026-12-19' }
const ok = { startDate: '2026-12-20', endDate: '2026-12-22', quantity: '2' }

test('valid request', () => {
  assert.deepEqual(validateRequest(ok, ctx), {})
})

test('same-day request is valid (1 day)', () => {
  assert.deepEqual(validateRequest({ ...ok, endDate: '2026-12-20' }, ctx), {})
})

test('missing, past and reversed dates', () => {
  assert.ok(validateRequest({ ...ok, startDate: '' }, ctx).startDate)
  assert.ok(validateRequest({ ...ok, startDate: '2026-12-18' }, ctx).startDate)
  assert.ok(validateRequest({ ...ok, endDate: '2026-12-19' }, ctx).endDate)
})

test('maximum rental days is enforced (5 ok, 6 not)', () => {
  assert.deepEqual(validateRequest({ ...ok, endDate: '2026-12-24' }, ctx), {})
  assert.match(validateRequest({ ...ok, endDate: '2026-12-25' }, ctx).endDate, /longest rental/)
})

test('dates must sit inside ONE active period', () => {
  assert.ok(validateRequest({ ...ok, startDate: '2026-12-30', endDate: '2027-01-02' }, ctx).endDate)
  assert.equal(findPeriod(periods, '2027-01-02', '2027-01-03'), undefined) // inactive period ignored
  assert.equal(findPeriod(periods, '2026-12-20', '2026-12-31').id, 'avl-1')
})

test('quantity rules', () => {
  assert.ok(validateRequest({ ...ok, quantity: '0' }, ctx).quantity)
  assert.ok(validateRequest({ ...ok, quantity: '4' }, ctx).quantity)
  assert.ok(validateRequest({ ...ok, quantity: '1.5' }, ctx).quantity)
})

test('estimate: 10 AZN (1000 qepik) x 3 days x 2 = 6000', () => {
  assert.equal(estimateTotal(listing, ok), 6000)
  assert.equal(estimateTotal(listing, { ...ok, endDate: '' }), null)
})

test('availability messages', () => {
  assert.match(availabilityMessage('INSUFFICIENT_CAPACITY', 1), /Only 1 unit/)
  assert.match(availabilityMessage('INSUFFICIENT_CAPACITY', 0), /Fully booked/)
  assert.match(availabilityMessage('SOMETHING_NEW'), /cannot be booked/)
})

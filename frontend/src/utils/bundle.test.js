import test from 'node:test'
import assert from 'node:assert/strict'
import { itemCost, bundleTotals, describeReason } from './bundle.js'
import { inclusiveDays, validatePeriod } from './calendar.js'

test('inclusiveDays counts both ends, and a same-day rental is one day', () => {
  assert.equal(inclusiveDays('2027-01-05', '2027-01-05'), 1)
  assert.equal(inclusiveDays('2027-01-05', '2027-01-07'), 3)
  assert.equal(inclusiveDays('2027-01-07', '2027-01-05'), 0)
  assert.equal(inclusiveDays('', '2027-01-05'), 0)
})

test('validatePeriod accepts a future range and rejects bad ones', () => {
  assert.equal(validatePeriod('2027-01-05', '2027-01-07', '2027-01-01'), null)
  assert.ok(validatePeriod('', '', '2027-01-01'))
  assert.ok(validatePeriod('2027-01-07', '2027-01-05', '2027-01-01'))
  assert.ok(validatePeriod('2026-12-30', '2027-01-02', '2027-01-01'))
})

test('itemCost is price x days x quantity (10 AZN x 3 days x 2 units = 60 AZN)', () => {
  assert.equal(itemCost(1000, 3, 2), 6000)
})

test('project example: camera 10, tripod 3, microphone 5 AZN/day for three days = 54 AZN', () => {
  const rows = [1000, 300, 500].map((price) => ({ cost: itemCost(price, 3, 1), available: true }))
  assert.equal(bundleTotals(rows).all, 5400)
})

test('bundleTotals separates available and unavailable items', () => {
  const totals = bundleTotals([
    { cost: 3000, available: true },
    { cost: 900, available: false },
  ])
  assert.deepEqual(totals, { all: 3900, available: 3000, availableCount: 1, unavailableCount: 1 })
})

test('describeReason names the free units for capacity problems', () => {
  assert.equal(describeReason('INSUFFICIENT_CAPACITY', { availableQuantity: 1 }), 'Only 1 free for these dates.')
  assert.match(describeReason('INSUFFICIENT_CAPACITY', { availableQuantity: 0 }), /Fully booked/)
  assert.match(describeReason('MAX_RENTAL_DAYS', { maxRentalDays: 7 }), /7 days/)
})
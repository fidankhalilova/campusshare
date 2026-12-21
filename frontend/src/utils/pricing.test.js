import test from 'node:test'
import assert from 'node:assert/strict'
import { rentalDays, totalPrice } from './pricing.js'
import { qepikToAzn, formatAzn, aznToQepik } from './money.js'

test('same-day rental counts as 1 day', () => {
  assert.equal(rentalDays('2026-12-20', '2026-12-20'), 1)
})

test('rental days are inclusive', () => {
  assert.equal(rentalDays('2026-12-18', '2026-12-20'), 3)
})

test('month, year and leap-day boundaries', () => {
  assert.equal(rentalDays('2026-12-30', '2027-01-02'), 4)
  assert.equal(rentalDays('2028-02-28', '2028-03-01'), 3) // 2028 is a leap year
})

test('invalid or reversed dates return null', () => {
  assert.equal(rentalDays('2026-12-20', '2026-12-19'), null)
  assert.equal(rentalDays('', '2026-12-19'), null)
  assert.equal(rentalDays('2026-02-31', '2026-03-02'), null)
  assert.equal(rentalDays(undefined, undefined), null)
})

test('PDF example: 10 AZN x 3 days x 2 units = 60 AZN', () => {
  const days = rentalDays('2026-12-15', '2026-12-17')
  assert.equal(totalPrice(10, days, 2), 60)
})

test('same formula in qepik (what the API sends)', () => {
  assert.equal(totalPrice(1000, 3, 2), 6000)
  assert.equal(formatAzn(totalPrice(1000, 3, 2)), '60.00 AZN')
})

test('free listing totals 0, not null', () => {
  assert.equal(totalPrice(0, 3, 2), 0)
})

test('invalid inputs return null', () => {
  assert.equal(totalPrice(1000, null, 2), null)
  assert.equal(totalPrice(1000, 3, 0), null)
  assert.equal(totalPrice(1000, 3, 1.5), null)
  assert.equal(totalPrice(-5, 3, 1), null)
})

test('money conversion', () => {
  assert.equal(qepikToAzn(6000), 60)
  assert.equal(formatAzn(1999), '19.99 AZN')
  assert.equal(formatAzn(0), '0.00 AZN')
  assert.equal(formatAzn(undefined), '—')
  assert.equal(aznToQepik('19.99'), 1999)
})

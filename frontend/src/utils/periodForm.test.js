import test from 'node:test'
import assert from 'node:assert/strict'
import { validatePeriodForm, periodToBody } from './periodForm.js'

const listing = { quantity: 3 }
const ctx = (extra = {}) => ({ listing, existing: [], today: '2026-12-19', isEdit: false, ...extra })
const ok = { startDate: '2026-12-20', endDate: '2026-12-25', capacity: '3', status: 'active' }

test('valid period', () => {
  assert.deepEqual(validatePeriodForm(ok, ctx()), {})
})

test('dates: missing, reversed, past (create only)', () => {
  assert.ok(validatePeriodForm({ ...ok, startDate: '' }, ctx()).startDate)
  assert.ok(validatePeriodForm({ ...ok, endDate: '2026-12-19' }, ctx()).endDate)
  assert.ok(validatePeriodForm({ ...ok, startDate: '2026-12-01', endDate: '2026-12-02' }, ctx()).startDate)
  assert.deepEqual(validatePeriodForm({ ...ok, startDate: '2026-12-01', endDate: '2026-12-02' }, ctx({ isEdit: true })), {})
})

test('capacity must be 1..listing.quantity', () => {
  assert.ok(validatePeriodForm({ ...ok, capacity: '0' }, ctx()).capacity)
  assert.ok(validatePeriodForm({ ...ok, capacity: '4' }, ctx()).capacity)
  assert.ok(validatePeriodForm({ ...ok, capacity: '1.5' }, ctx()).capacity)
})

test('overlap with another active period is flagged (inclusive end)', () => {
  const existing = [{ status: 'active', startDate: '2026-12-25', endDate: '2026-12-30' }]
  assert.ok(validatePeriodForm(ok, ctx({ existing })).endDate)
  const adjacent = [{ status: 'active', startDate: '2026-12-26', endDate: '2026-12-30' }]
  assert.deepEqual(validatePeriodForm(ok, ctx({ existing: adjacent })), {})
  const inactive = [{ status: 'inactive', startDate: '2026-12-25', endDate: '2026-12-30' }]
  assert.deepEqual(validatePeriodForm(ok, ctx({ existing: inactive })), {})
})

test('periodToBody sends a number capacity', () => {
  assert.equal(periodToBody(ok).capacity, 3)
})

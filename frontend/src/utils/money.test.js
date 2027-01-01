import test from 'node:test'
import assert from 'node:assert/strict'
import { aznToQepik, formatAzn, qepikToAzn } from './money.js'

test('qepikToAzn converts qepik to AZN', () => {
  assert.equal(qepikToAzn(6000), 60)
})

test('formatAzn formats AZN with two decimals', () => {
  assert.equal(formatAzn(6000), '60.00 AZN')
})

test('formatAzn never shows NaN', () => {
  assert.equal(formatAzn(null), '—')
  assert.equal(formatAzn(''), '—')
  assert.equal(formatAzn(undefined), '—')
})

test('aznToQepik avoids float noise', () => {
  assert.equal(aznToQepik('19.99'), 1999)
})
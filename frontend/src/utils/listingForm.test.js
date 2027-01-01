import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyListingForm, validateListingForm, formToBody, listingToForm, mapListingError } from './listingForm.js'

const valid = () => ({ ...emptyListingForm('Library desk'), title: 'Tripod', description: 'Sturdy tripod', categoryId: 'cat-001' })

test('a complete form has no errors', () => {
  assert.deepEqual(validateListingForm(valid()), {})
})

test('required and range checks', () => {
  const errors = validateListingForm({ ...valid(), title: 'ab', description: ' ', categoryId: '', price: '1.234',
    quantity: '0', maxRentalDays: '-1', collectionLocation: '', imagesText: '' })
  for (const key of ['title', 'description', 'categoryId', 'price', 'quantity', 'maxRentalDays', 'collectionLocation', 'imagesText']) {
    assert.ok(errors[key], `expected an error for ${key}`)
  }
})

test('image rules: duplicates and bad values', () => {
  assert.ok(validateListingForm({ ...valid(), imagesText: '/images/a.svg\n/images/a.svg' }).imagesText)
  assert.ok(validateListingForm({ ...valid(), imagesText: 'not a url' }).imagesText)
  assert.deepEqual(validateListingForm({ ...valid(), imagesText: '/images/a.svg\nhttps://example.com/b.png' }), {})
})

test('formToBody sends integer qepik and numbers', () => {
  const body = formToBody({ ...valid(), price: '4.45', quantity: '3', maxRentalDays: '5' })
  assert.equal(body.price, 445)
  assert.equal(body.quantity, 3)
  assert.equal(body.attributes.maxRentalDays, 5)
  assert.deepEqual(body.images, ['/images/campus-share.svg'])
})

test('free listing: price 0 is valid and stays 0', () => {
  assert.equal(formToBody({ ...valid(), price: '0' }).price, 0)
})

test('listingToForm round-trips price and images', () => {
  const form = listingToForm({ title: 'T', description: 'D', categoryId: 'c', price: 445, quantity: 2, status: 'active',
    images: ['/images/a.svg', '/images/b.svg'], attributes: { condition: 'good', maxRentalDays: 7, collectionLocation: 'X' } })
  assert.equal(form.price, '4.45')
  assert.equal(form.imagesText, '/images/a.svg\n/images/b.svg')
})

test('mapListingError maps 422 details and business conflicts', () => {
  const a = mapListingError({ status: 422, details: { images: 'Invalid value.', title: 'Invalid value.' } })
  assert.ok(a.fieldErrors.imagesText && a.fieldErrors.title)
  const b = mapListingError({ status: 409, code: 'AVAILABILITY_CAPACITY', message: 'Reduce availability capacity' })
  assert.ok(b.fieldErrors.quantity)
  assert.match(mapListingError({ status: 403 }).banner, /own listings/)
})

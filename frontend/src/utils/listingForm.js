// Pure helpers for the create/edit listing form (easy to unit test).
// Form values are strings so inputs stay controlled; prices are typed in AZN.

import { aznToQepik, qepikToAzn } from './money.js'
import { isValidImageValue } from './images.js'
import { CONDITIONS } from './listingFilters.js'

const PRICE = /^\d+(\.\d{1,2})?$/
const WHOLE = /^[1-9]\d*$/
export const DEFAULT_IMAGE = '/images/campus-share.svg'

export function emptyListingForm(collectionLocation = '') {
  return {
    title: '', description: '', categoryId: '', price: '0', quantity: '1', status: 'active',
    condition: 'good', maxRentalDays: '7', collectionLocation, restrictions: '', imagesText: DEFAULT_IMAGE,
  }
}

// API listing -> form values
export function listingToForm(listing) {
  const a = listing.attributes
  return {
    title: listing.title,
    description: listing.description,
    categoryId: listing.categoryId,
    price: String(qepikToAzn(listing.price)),
    quantity: String(listing.quantity),
    status: listing.status === 'inactive' ? 'inactive' : 'active',
    condition: a.condition,
    maxRentalDays: String(a.maxRentalDays),
    collectionLocation: a.collectionLocation ?? '',
    restrictions: a.restrictions ?? '',
    imagesText: listing.images.join('\n'),
  }
}

// One image per line; blank lines ignored.
export function parseImages(text) {
  return text.split('\n').map((line) => line.trim()).filter(Boolean)
}

// Mirrors backend/src/validation.js updateListing, plus "at least one image" for a usable page.
export function validateListingForm(form) {
  const errors = {}
  const title = form.title.trim()
  if (title.length < 3) errors.title = 'Title must be at least 3 characters'
  else if (title.length > 120) errors.title = 'Title must be at most 120 characters'
  if (!form.description.trim()) errors.description = 'Description is required'
  else if (form.description.length > 2000) errors.description = 'Description must be at most 2000 characters'
  if (!form.categoryId) errors.categoryId = 'Choose a category'
  if (!PRICE.test(form.price.trim())) errors.price = 'Enter 0 for free, or an amount like 4.50'
  if (!WHOLE.test(form.quantity.trim())) errors.quantity = 'Enter a whole number of units, 1 or more'
  if (!CONDITIONS.includes(form.condition)) errors.condition = 'Choose a condition'
  if (!WHOLE.test(form.maxRentalDays.trim())) errors.maxRentalDays = 'Enter a whole number of days, 1 or more'
  if (!form.collectionLocation.trim()) errors.collectionLocation = 'Say where the item is collected'
  if (form.restrictions.length > 2000) errors.restrictions = 'Restrictions must be at most 2000 characters'
  const images = parseImages(form.imagesText)
  if (images.length === 0) errors.imagesText = 'Add at least one image'
  else if (new Set(images).size !== images.length) errors.imagesText = 'Each image can be listed only once'
  else if (!images.every(isValidImageValue)) errors.imagesText = 'Every line must be an http(s) link or a path like /images/camera.svg'
  return errors
}

// Form values -> body for POST /listings and PATCH /listings/:id (price in qəpik).
export function formToBody(form) {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    categoryId: form.categoryId,
    images: parseImages(form.imagesText),
    price: aznToQepik(form.price.trim()),
    quantity: Number(form.quantity),
    status: form.status,
    attributes: {
      condition: form.condition,
      maxRentalDays: Number(form.maxRentalDays),
      collectionLocation: form.collectionLocation.trim(),
      restrictions: form.restrictions.trim(),
    },
  }
}

// Backend error -> { fieldErrors, banner }.
//  422 details already use our field names (except `images`).
//  409 codes are business-rule refusals that we attach to the field that caused them.
export function mapListingError(error) {
  const fieldErrors = {}
  let banner
  if (error?.status === 422 && error.details) {
    for (const [key, message] of Object.entries(error.details)) {
      fieldErrors[key === 'images' ? 'imagesText' : key] = message === 'Invalid value.' ? 'This value is not accepted' : message
    }
    banner = 'Please fix the highlighted fields.'
  } else if (error?.code === 'AVAILABILITY_CAPACITY') {
    fieldErrors.quantity = 'An availability period has a larger capacity. Reduce that capacity first, then lower the quantity.'
    banner = error.message
  } else if (error?.code === 'ACTIVE_TRANSACTIONS_EXIST') {
    fieldErrors.maxRentalDays = 'An existing request is longer than this. Resolve it first or keep a longer limit.'
    banner = error.message
  } else if (error?.code === 'LISTING_INACTIVE') {
    banner = 'This listing is archived and can no longer be edited.'
  } else if (error?.status === 403) {
    banner = 'You can only edit your own listings.'
  } else {
    banner = error?.message || 'Could not save the listing. Please try again.'
  }
  return { fieldErrors, banner }
}

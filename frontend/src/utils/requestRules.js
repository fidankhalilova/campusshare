// Pure rules for the rental request form (CS02, CS03, CS04, CS06, M06.01, M08.01).
// The backend re-checks everything; this gives fast, specific feedback while typing.
import { rentalDays, totalPrice } from './pricing.js'

const WHOLE = /^[1-9]\d*$/

// The availability period that fully contains [startDate, endDate], or undefined.
// The API needs this period's id when creating a request.
export function findPeriod(periods, startDate, endDate) {
  return periods.find((p) => p.status === 'active' && p.startDate <= startDate && endDate <= p.endDate)
}

// form = { startDate, endDate, quantity }. Returns { fieldName: message }; {} means valid.
export function validateRequest(form, { listing, periods, today }) {
  const errors = {}
  const startOk = rentalDays(form.startDate, form.startDate) !== null
  const endOk = rentalDays(form.endDate, form.endDate) !== null

  if (!startOk) errors.startDate = 'Choose a start date'
  else if (form.startDate < today) errors.startDate = 'The start date cannot be in the past'

  if (!endOk) errors.endDate = 'Choose an end date'
  else if (startOk && form.endDate < form.startDate) errors.endDate = 'The end date cannot be before the start date'

  if (!WHOLE.test(form.quantity.trim())) errors.quantity = 'Enter a whole number, 1 or more'
  else if (Number(form.quantity) > listing.quantity) errors.quantity = `This provider owns only ${listing.quantity} unit(s)`

  if (!errors.startDate && !errors.endDate) {
    const days = rentalDays(form.startDate, form.endDate)
    if (days > listing.attributes.maxRentalDays) {
      errors.endDate = `The longest rental is ${listing.attributes.maxRentalDays} day(s); you chose ${days}`
    } else if (!findPeriod(periods, form.startDate, form.endDate)) {
      errors.endDate = 'Both dates must fall inside one active availability period (see the list below)'
    }
  }
  return errors
}

// Estimated total in qəpik, or null until dates and quantity are valid.
export function estimateTotal(listing, form) {
  return totalPrice(listing.price, rentalDays(form.startDate, form.endDate), Number(form.quantity))
}

// Reason codes from GET /listings/:id/availability/check and 409 errors -> readable text.
export function availabilityMessage(reason, availableQuantity = 0) {
  switch (reason) {
    case 'INSUFFICIENT_CAPACITY':
      return availableQuantity > 0
        ? `Only ${availableQuantity} unit(s) are free on every one of these days. Lower the quantity or change the dates.`
        : 'Fully booked on at least one of these days. Try other dates.'
    case 'OUTSIDE_AVAILABILITY':
      return 'These dates are not inside one availability period.'
    case 'AVAILABILITY_INACTIVE':
      return 'These dates are not inside an active availability period.'
    case 'AVAILABILITY_EXPIRED':
      return 'These dates have already started or passed.'
    case 'MAX_RENTAL_DAYS':
      return 'This is longer than the maximum rental length.'
    case 'LISTING_INACTIVE':
      return 'This listing is not accepting requests right now.'
    case 'SCHEDULE_CONFLICT':
      return 'This conflicts with another booking.'
    default:
      return 'These dates cannot be booked.'
  }
}

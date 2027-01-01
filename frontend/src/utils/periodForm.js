// Pure helpers for the availability period form (CS05, M05.03).
import { rentalDays } from './pricing.js'

const WHOLE = /^[1-9]\d*$/

// Mirrors backend updatePeriod: valid dates, end >= start, 1 <= capacity <= listing quantity.
// Extra UX rules: a NEW period cannot start in the past; active periods must not overlap
// (the backend checks overlap too and stays authoritative).
//   ctx = { listing, existing: otherPeriods, today: 'YYYY-MM-DD', isEdit }
export function validatePeriodForm(form, { listing, existing, today, isEdit }) {
  const errors = {}
  const startOk = rentalDays(form.startDate, form.startDate) !== null
  const endOk = rentalDays(form.endDate, form.endDate) !== null
  if (!startOk) errors.startDate = 'Choose a start date'
  else if (!isEdit && form.startDate < today) errors.startDate = 'A new period cannot start in the past'
  if (!endOk) errors.endDate = 'Choose an end date'
  else if (startOk && form.endDate < form.startDate) errors.endDate = 'End date must not be before start date'

  if (!WHOLE.test(form.capacity.trim())) errors.capacity = 'Enter a whole number, 1 or more'
  else if (Number(form.capacity) > listing.quantity) errors.capacity = `At most ${listing.quantity} (the number of units you own)`

  if (!errors.startDate && !errors.endDate && form.status === 'active') {
    const clash = existing.find((p) => p.status === 'active' && p.startDate <= form.endDate && form.startDate <= p.endDate)
    if (clash) errors.endDate = `Overlaps the active period ${clash.startDate} to ${clash.endDate}`
  }
  return errors
}

export function periodToBody(form) {
  return {
    startDate: form.startDate,
    endDate: form.endDate,
    capacity: Number(form.capacity),
    status: form.status,
  }
}

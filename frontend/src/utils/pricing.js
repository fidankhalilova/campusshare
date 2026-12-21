// Rental pricing. Same formula as backend/src/policies.js (campus-share):
//   days  = endDate - startDate + 1   (inclusive, same day = 1)
//   total = dailyPrice * days * quantity
// The backend price is the authoritative one; this is only the live estimate (M06.02).

const MS_PER_DAY = 24 * 60 * 60 * 1000

// Parse 'YYYY-MM-DD' as a UTC timestamp. Returns NaN for anything else,
// including impossible dates like '2026-02-31'. UTC avoids daylight-saving errors.
function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN
  const [y, m, d] = value.split('-').map(Number)
  const ms = Date.UTC(y, m - 1, d)
  return new Date(ms).toISOString().slice(0, 10) === value ? ms : NaN
}

// Returns a whole number of days, or null if a date is missing/invalid
// or the end is before the start. null means "show a validation message".
export function rentalDays(startDate, endDate) {
  const start = parseDate(startDate)
  const end = parseDate(endDate)
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null
  return (end - start) / MS_PER_DAY + 1
}

// Works in any unit (AZN or qəpik) - the result is in the unit of dailyPrice.
// Returns null for invalid input; 0 is a real result for a free listing.
export function totalPrice(dailyPrice, days, quantity) {
  if (!Number.isInteger(dailyPrice) || dailyPrice < 0) return null
  if (!Number.isInteger(days) || days < 1) return null
  if (!Number.isInteger(quantity) || quantity < 1) return null
  return dailyPrice * days * quantity
}

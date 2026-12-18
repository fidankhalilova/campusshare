// Rental dates from the backend look like '2026-12-18'.

// Today's date in Baku, in the same format. 'sv-SE' gives YYYY-MM-DD.
export function today() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Baku' })
}

// Negative: a is earlier. 0: same day. Positive: a is later.
export function compareDates(a, b) {
  return a.localeCompare(b)
}

// '2026-12-18' -> '18 Dec 2026'
export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

// Overdue: collected, not returned yet, and the end date has passed.
export function isOverdue(transaction, currentDate = today()) {
  const endDate = transaction.requestDetails.endDate
  return transaction.status === 'in_progress' && compareDates(endDate, currentDate) < 0
}
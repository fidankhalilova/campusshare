// The API stores money as integer qəpik (1 AZN = 100 qəpik).
// Convert only for display, never store AZN decimals in state.

// 6000 -> 60
export function qepikToAzn(qepik) {
  return Number(qepik) / 100
}

// 6000 -> '60.00 AZN'. Invalid input -> '—' so the UI never shows 'NaN AZN'.
export function formatAzn(qepik) {
  const azn = qepikToAzn(qepik)
  if (qepik === null || qepik === '' || !Number.isFinite(azn)) return '—'
  return `${azn.toFixed(2)} AZN`
}

// For forms: user types '19.99' AZN, API needs 1999 qəpik.
// Math.round fixes float noise: 19.99 * 100 = 1998.9999999999998
export function aznToQepik(azn) {
  return Math.round(Number(azn) * 100)
}

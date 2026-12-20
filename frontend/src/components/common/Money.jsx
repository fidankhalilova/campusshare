// The backend sends prices in qəpik: 1000 means 10 AZN.
export default function Money({ amount }) {
  if (amount === 0) return <span>Free</span>
  return <span>{(amount / 100).toFixed(2)} AZN</span>
}

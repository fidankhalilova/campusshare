// Shows a rating from 1 to 5 as stars.
export default function Rating({ value }) {
  const stars = Math.round(value)
  return (
    <span role="img" aria-label={`${value} out of 5`}>
      {'★'.repeat(stars) + '☆'.repeat(5 - stars)}
    </span>
  )
}

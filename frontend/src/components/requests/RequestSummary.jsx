import { formatAzn } from '../../utils/money.js'
import { formatDate } from '../../utils/dates.js'

// Read-only review step shown before submitting (M06.03). Pure display: all values arrive as props.
export default function RequestSummary({ listing, startDate, endDate, days, quantity, total, note }) {
  const rows = [
    ['Item', listing.title],
    ['Collection location', listing.attributes.collectionLocation],
    ['Rental period', startDate === endDate ? formatDate(startDate) : `${formatDate(startDate)} – ${formatDate(endDate)}`],
    ['Rental days (inclusive)', String(days)],
    ['Quantity', String(quantity)],
    ['Daily price', listing.price === 0 ? 'Free' : formatAzn(listing.price)],
  ]
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold">Review your request</h2>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-slate-500">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
        {note && (
          <div className="contents">
            <dt className="text-slate-500">Your note</dt>
            <dd className="font-medium whitespace-pre-line">{note}</dd>
          </div>
        )}
      </dl>
      <p className="mt-4 text-xl font-bold">
        Estimated total: {total === 0 ? 'Free' : formatAzn(total)}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        The server calculates the final price when it receives the request and locks it. The provider still has to approve the request.
      </p>
    </div>
  )
}

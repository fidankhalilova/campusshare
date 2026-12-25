import { formatDate } from '../../utils/dates.js'

// Label + colour for one availability period returned by GET /listings/:id/availability.
function describePeriod(period) {
  if (period.expired) return { text: 'Ended', style: 'bg-slate-200 text-slate-700' }
  if (period.status !== 'active') return { text: 'Inactive', style: 'bg-slate-200 text-slate-700' }
  if (period.commitmentConflict) return { text: 'Over-committed', style: 'bg-amber-100 text-amber-800' }
  if (period.availableQuantity <= 0) return { text: 'Fully booked', style: 'bg-red-100 text-red-800' }
  return { text: 'Available', style: 'bg-green-100 text-green-800' }
}

// Read-only list of availability periods (CS05). Reused by details, request form and My listings.
export default function AvailabilityList({ periods }) {
  if (periods.length === 0) {
    return <p className="text-sm text-slate-600">The provider has not added any availability periods yet.</p>
  }
  const sorted = [...periods].sort((a, b) => a.startDate.localeCompare(b.startDate)) // copy, then sort
  return (
    <ul className="divide-y divide-slate-200 rounded-md border border-slate-200 bg-white">
      {sorted.map((period) => {
        const { text, style } = describePeriod(period)
        return (
          <li key={period.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
            <span className="font-medium">
              {formatDate(period.startDate)} – {formatDate(period.endDate)}
            </span>
            <span className="text-slate-600">
              Capacity {period.capacity}
              {!period.expired && period.status === 'active' && <> · up to {period.availableQuantity} free</>}
            </span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>{text}</span>
          </li>
        )
      })}
    </ul>
  )
}

import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { fetchAllPages } from '../api/fetchAllPages.js'
import useResource from '../hooks/useResource.js'
import useCurrentUser from '../hooks/useCurrentUser.js'
import Spinner from '../components/common/Spinner.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import ListingActions from '../components/listings/ListingActions.jsx'
import AvailabilityManager from '../components/listings/AvailabilityManager.jsx'
import { formatAzn } from '../utils/money.js'
import { resolveImageUrl } from '../utils/images.js'

// Provider's own listings (M05.01, M05.05). Route: /my-listings
// The API only returns ONE status per request (default: active), so we load the three
// statuses separately and combine them. Tab filtering is then done on the full list.
const STATUSES = ['active', 'inactive', 'archived']
const TABS = ['all', ...STATUSES]

const BADGE = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-slate-200 text-slate-700',
  archived: 'bg-amber-100 text-amber-800',
}

// One line that explains the listing's current availability (derived from API fields).
function availabilitySummary(listing) {
  if (listing.status === 'archived') return 'Archived: kept for history only.'
  if (listing.status === 'inactive') return 'Hidden from discovery. Activate it to receive requests.'
  const overdue = listing.overdue ? ' · A rental is overdue (not returned).' : ''
  if (listing.requestable) {
    return `Requestable now · up to ${listing.availableQuantity} of ${listing.quantity} units free${overdue}`
  }
  return `Not requestable: no future availability period with free units${overdue}`
}

function ListingRow({ listing, currentUserId, onChanged }) {
  const [managing, setManaging] = useState(false)
  // Controls are shown only to the owner (M05.05). The API enforces this too (403).
  const isOwner = listing.providerId === currentUserId
  const canEdit = isOwner && listing.status !== 'archived'

  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start gap-4">
        {listing.images[0] && (
          <img src={resolveImageUrl(listing.images[0])} alt="" className="h-20 w-20 rounded-md border object-cover" />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/listings/${listing.id}`} className="text-lg font-semibold text-blue-700 hover:underline">
              {listing.title}
            </Link>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${BADGE[listing.status]}`}>
              {listing.status}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-700">
            {listing.price === 0 ? 'Free' : `${formatAzn(listing.price)} / day`} · {listing.quantity} unit
            {listing.quantity === 1 ? '' : 's'} · max {listing.attributes.maxRentalDays} days
          </p>
          <p className="mt-1 text-sm text-slate-600">{availabilitySummary(listing)}</p>
        </div>

        {canEdit && (
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/my-listings/${listing.id}/edit`}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
            >
              Edit
            </Link>
            <button
              type="button"
              onClick={() => setManaging((open) => !open)}
              aria-expanded={managing}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
            >
              {managing ? 'Close' : 'Manage'}
            </button>
          </div>
        )}
      </div>

      {canEdit && managing && (
        <div className="mt-4 grid gap-4 border-t border-slate-200 pt-4">
          <ListingActions listing={listing} onChanged={onChanged} />
          <AvailabilityManager listing={listing} onChanged={onChanged} />
        </div>
      )}
    </li>
  )
}

export default function MyListings() {
  const { currentUser } = useCurrentUser()
  const location = useLocation()
  const [tab, setTab] = useState('all')
  const userId = currentUser?.id
  const isProvider = Boolean(currentUser?.roles?.includes('provider'))

  // Reloads when the selected account changes (M01.05).
  const { data: listings, loading, error, reload } = useResource(async () => {
    if (!userId || !isProvider) return []
    const groups = await Promise.all(STATUSES.map((status) => fetchAllPages('/listings', { providerId: userId, status })))
    return groups.flat()
  }, [userId, isProvider])

  if (!currentUser) return <Spinner label="Loading user…" />
  if (!isProvider) {
    return (
      <div className="mx-auto max-w-xl p-4">
        <EmptyState title="Providers only" message="Your account does not have the provider role, so it has no listings." />
      </div>
    )
  }
  if (loading && !listings) return <Spinner label="Loading your listings…" />
  if (error) return <ErrorMessage message={error.message} onRetry={reload} />

  // Derived data: counts and the visible rows are computed, not stored.
  const all = listings ?? []
  const counts = { all: all.length, ...Object.fromEntries(STATUSES.map((s) => [s, all.filter((l) => l.status === s).length])) }
  const visible = [...(tab === 'all' ? all : all.filter((l) => l.status === tab))].sort(
    (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  ) // sort a COPY: sorting `all` in place would mutate the loaded data

  return (
    <div className="mx-auto max-w-4xl p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">My listings</h1>
        <Link to="/my-listings/new" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          New listing
        </Link>
      </div>

      {location.state?.flash && (
        <div role="status" className="mt-3 rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-800">
          {location.state.flash}
        </div>
      )}

      <div role="group" aria-label="Filter by status" className="mt-4 flex flex-wrap gap-2">
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
            className={`rounded-full border px-3 py-1 text-sm capitalize ${
              tab === name ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300 bg-white hover:bg-slate-100'
            }`}
          >
            {name} ({counts[name]})
          </button>
        ))}
      </div>

      <div className="mt-4">
        {visible.length === 0 ? (
          <EmptyState
            title={all.length === 0 ? 'You have no listings yet' : `No ${tab} listings`}
            message={all.length === 0 ? 'Create your first listing to start lending.' : undefined}
            action={
              all.length === 0 ? (
                <Link to="/my-listings/new" className="text-blue-700 underline">Create a listing</Link>
              ) : undefined
            }
          />
        ) : (
          <ul className="grid gap-3">
            {visible.map((listing) => (
              <ListingRow key={listing.id} listing={listing} currentUserId={userId} onChanged={reload} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

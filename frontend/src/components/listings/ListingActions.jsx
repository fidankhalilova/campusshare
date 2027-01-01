import { useState } from 'react'
import { api } from '../../api/client.js'

// Owner controls for one listing: activate / deactivate / archive (M05.02).
//   listing    the listing (owner only: the parent already checks, the API answers 403 otherwise)
//   onChanged  called after a successful change so the parent reloads its data
// Archiving is permanent and is refused by the backend while requests are unresolved.

function explain(error) {
  if (error.code === 'ACTIVE_TRANSACTIONS_EXIST') {
    return 'Cannot archive: this listing still has requests that are pending, approved or collected. Reject, cancel or complete them first, then try again.'
  }
  if (error.code === 'LISTING_INACTIVE') return 'This listing is already archived.'
  if (error.status === 403) return 'Only the owner can change this listing.'
  return error.message || 'The change failed. Please try again.'
}

export default function ListingActions({ listing, onChanged }) {
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState(null) // { type: 'success' | 'error', text }

  if (listing.status === 'archived') return <p className="text-sm text-slate-600">Archived listings cannot be changed.</p>

  // One runner for every action: lock buttons, call the API, show the result.
  const run = async (request, successText) => {
    if (busy) return
    setBusy(true)
    setMessage(null)
    try {
      await request()
      setConfirming(false)
      setMessage({ type: 'success', text: successText })
      onChanged?.()
    } catch (error) {
      setConfirming(false)
      setMessage({ type: 'error', text: explain(error) })
    } finally {
      setBusy(false)
    }
  }

  const setStatus = (status) =>
    run(() => api.patch(`/listings/${listing.id}`, { status }), status === 'active' ? 'Listing activated.' : 'Listing deactivated.')
  const archive = () => run(() => api.delete(`/listings/${listing.id}`), 'Listing archived.')

  const btn = 'rounded-md border px-3 py-1.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50'

  return (
    <section aria-label="Listing status actions">
      <h3 className="text-sm font-semibold">Listing status</h3>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {listing.status === 'active' ? (
          <button type="button" disabled={busy} onClick={() => setStatus('inactive')} className={`${btn} border-slate-300 bg-white hover:bg-slate-100`}>
            Deactivate
          </button>
        ) : (
          <button type="button" disabled={busy} onClick={() => setStatus('active')} className={`${btn} border-green-600 bg-green-600 text-white hover:bg-green-700`}>
            Activate
          </button>
        )}

        {confirming ? (
          <>
            <span className="text-sm text-red-700">Archive permanently?</span>
            <button type="button" disabled={busy} onClick={archive} className={`${btn} border-red-600 bg-red-600 text-white hover:bg-red-700`}>
              {busy ? 'Archiving…' : 'Yes, archive'}
            </button>
            <button type="button" disabled={busy} onClick={() => setConfirming(false)} className={`${btn} border-slate-300 bg-white hover:bg-slate-100`}>
              Keep
            </button>
          </>
        ) : (
          <button type="button" disabled={busy} onClick={() => setConfirming(true)} className={`${btn} border-red-300 bg-white text-red-700 hover:bg-red-50`}>
            Archive
          </button>
        )}
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Inactive listings are hidden and cannot get new requests. Archived listings stay as history.
      </p>
      {message && (
        <p role={message.type === 'error' ? 'alert' : 'status'}
          className={`mt-2 text-sm ${message.type === 'error' ? 'text-red-700' : 'text-green-700'}`}>
          {message.text}
        </p>
      )}
    </section>
  )
}

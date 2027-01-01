import { useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client.js'
import useListing from '../hooks/useListing.js'
import useResource from '../hooks/useResource.js'
import useDebouncedValue from '../hooks/useDebouncedValue.js'
import useCurrentUser from '../hooks/useCurrentUser.js'
import FormField from '../components/common/FormField.jsx'
import Spinner from '../components/common/Spinner.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import AvailabilityList from '../components/listings/AvailabilityList.jsx'
import RequestSummary from '../components/requests/RequestSummary.jsx'
import { rentalDays } from '../utils/pricing.js'
import { formatAzn } from '../utils/money.js'
import { today } from '../utils/dates.js'
import { fieldErrorsFrom } from '../utils/apiErrors.js'
import { findPeriod, validateRequest, estimateTotal, availabilityMessage } from '../utils/requestRules.js'

// Route: /listings/:id/request (M06.01-M06.05, M08.02-M08.04, CS02-CS04, CS06)
// Steps: "form" (dates + quantity, live check + price) -> "summary" -> "done".

function Message({ title, message, to, linkText }) {
  return (
    <div className="mx-auto max-w-xl p-4">
      <EmptyState title={title} message={message} action={<Link to={to} className="text-blue-700 underline">{linkText}</Link>} />
    </div>
  )
}

export default function RequestForm() {
  const { id } = useParams()
  const { currentUser } = useCurrentUser()
  const { listing, periods, notFound, error, loading, reload } = useListing(id)

  if (loading && !listing && !notFound) return <Spinner label="Loading listing…" />
  if (error) return <ErrorMessage message={error.message} onRetry={reload} />
  if (notFound || !listing) {
    return <Message title="Listing not found" message="You cannot request something that does not exist." to="/" linkText="Back to listings" />
  }
  if (!currentUser) return <Spinner label="Loading user…" />

  // Guards: who may request what (M06, M03.04). The backend enforces the same rules.
  const back = `/listings/${listing.id}`
  if (currentUser.id === listing.providerId) {
    return <Message title="This is your own listing" message="You cannot request your own items." to={back} linkText="Back to the listing" />
  }
  if (!currentUser.roles.includes('consumer')) {
    return <Message title="Consumers only" message="Your account cannot make requests." to={back} linkText="Back to the listing" />
  }
  if (listing.status !== 'active') {
    return <Message title="Not available" message={`This listing is ${listing.status} and cannot receive new requests.`} to={back} linkText="Back to the listing" />
  }

  // key={currentUser.id}: switching account starts a fresh form.
  return <RequestFlow key={`${currentUser.id}-${listing.id}`} listing={listing} periods={periods} refreshListing={reload} />
}

function RequestFlow({ listing, periods, refreshListing }) {
  const [form, setForm] = useState({ startDate: '', endDate: '', quantity: '1', consumerNote: '' })
  const [step, setStep] = useState('form') // 'form' | 'summary' | 'done'
  const [submitting, setSubmitting] = useState(false)
  const [banner, setBanner] = useState(null) // { type: 'error' | 'warning', text }
  const [created, setCreated] = useState(null) // transaction returned by the API
  const [checkRound, setCheckRound] = useState(0) // bump to force a new availability check
  const submitLock = useRef(false) // blocks a second submit even before React re-renders

  // ---- Derived data (no extra state) ----
  const errors = validateRequest(form, { listing, periods, today: today() })
  const valid = Object.keys(errors).length === 0
  const days = rentalDays(form.startDate, form.endDate)
  const total = estimateTotal(listing, form)
  const period = valid ? findPeriod(periods, form.startDate, form.endDate) : undefined

  // ---- Live availability check against the API (debounced) ----
  const checkKey = valid ? `${form.startDate}|${form.endDate}|${form.quantity}` : ''
  const settledKey = useDebouncedValue(checkKey, 400)
  const { data: check, loading: checking, error: checkError } = useResource(
    async (signal) => {
      if (!settledKey) return null
      const [startDate, endDate, quantity] = settledKey.split('|')
      return (await api.get(`/listings/${listing.id}/availability/check`, { startDate, endDate, quantity }, signal)).data
    },
    [listing.id, settledKey, checkRound],
  )
  const checkIsCurrent = Boolean(checkKey) && settledKey === checkKey && !checking
  const canContinue = valid && checkIsCurrent && check?.available === true

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setBanner(null)
  }

  const submit = async () => {
    if (submitLock.current) return // duplicate-submit lock (M06.04)
    submitLock.current = true
    setSubmitting(true)
    setBanner(null)
    try {
      const body = {
        listingId: listing.id,
        availabilityId: period.id,
        quantity: Number(form.quantity),
        requestDetails: { startDate: form.startDate, endDate: form.endDate },
      }
      if (form.consumerNote.trim()) body.consumerNote = form.consumerNote.trim()
      const { data } = await api.post('/transactions', body)
      setCreated(data)
      setStep('done') // stays locked: this request must not be sent twice
    } catch (err) {
      submitLock.current = false
      if (err.status === 409) {
        // Availability changed since the check: explain, refresh data, go back to the form (M08.03, M08.04).
        setBanner({
          type: 'warning',
          text: `${availabilityMessage(err.code, err.details?.availableQuantity)} Availability was refreshed.`,
        })
        setStep('form')
        setCheckRound((n) => n + 1)
        refreshListing()
      } else if (err.status === 422) {
        const details = Object.values(fieldErrorsFrom(err)).join(' ')
        setBanner({ type: 'error', text: `The server rejected the request. ${details}`.trim() })
        setStep('form')
      } else if (err.status === 403) {
        setBanner({ type: 'error', text: 'You are not allowed to request this listing.' })
      } else {
        setBanner({ type: 'error', text: err.message || 'The request could not be sent. Please try again.' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  // ---------- Step: done ----------
  if (step === 'done' && created) {
    const differs = created.totalPrice !== total
    return (
      <div className="mx-auto max-w-xl p-4">
        <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-900">
          <h1 className="text-xl font-bold">Request sent</h1>
          <p className="mt-1 text-sm">The provider will approve or reject it. You can withdraw it while it is still pending.</p>
          <p className="mt-3 font-semibold">
            Locked price: {created.totalPrice === 0 ? 'Free' : formatAzn(created.totalPrice)}
            {differs && <span className="font-normal"> (the estimate was {total === 0 ? 'free' : formatAzn(total)})</span>}
          </p>
        </div>
        <p className="mt-4 flex flex-wrap gap-4 text-sm">
          <Link to={`/transactions/${created.id}`} className="text-blue-700 underline">View this request</Link>
          <Link to="/transactions" className="text-blue-700 underline">All my requests</Link>
          <Link to={`/listings/${listing.id}`} className="text-blue-700 underline">Back to the listing</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl p-4">
      <Link to={`/listings/${listing.id}`} className="text-sm text-blue-700 underline">← Back to the listing</Link>
      <h1 className="mt-2 text-2xl font-bold">Request: {listing.title}</h1>
      <p className="text-sm text-slate-600">
        {listing.price === 0 ? 'Free to borrow' : `${formatAzn(listing.price)} per day`} · up to {listing.attributes.maxRentalDays} days ·
        end date is included in the rental
      </p>

      {banner && (
        <div role="alert"
          className={`mt-3 rounded-md border p-3 text-sm ${banner.type === 'warning' ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-red-200 bg-red-50 text-red-800'}`}>
          {banner.text}
        </div>
      )}

      {step === 'summary' && valid ? (
        <div className="mt-4 grid gap-4">
          <RequestSummary listing={listing} startDate={form.startDate} endDate={form.endDate} days={days}
            quantity={Number(form.quantity)} total={total} note={form.consumerNote.trim()} />
          <div className="flex gap-2">
            <button type="button" onClick={() => setStep('form')} disabled={submitting}
              className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100 disabled:opacity-50">
              Back
            </button>
            <button type="button" onClick={submit} disabled={submitting}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
              {submitting ? 'Sending…' : 'Confirm and send request'}
            </button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={(e) => { e.preventDefault(); if (canContinue) setStep('summary') }}
          className="mt-4 grid gap-4 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-3">
          {/* Show a field's error only after the user has typed something there, so the empty form is calm. */}
          <FormField label="Start date" type="date" name="startDate" required value={form.startDate} onChange={handleChange}
            error={form.startDate ? errors.startDate : undefined} />
          <FormField label="End date (included)" type="date" name="endDate" required value={form.endDate} onChange={handleChange}
            error={form.endDate ? errors.endDate : undefined} />
          <FormField label="Quantity" name="quantity" required inputMode="numeric" value={form.quantity} onChange={handleChange}
            error={errors.quantity} hint={`1 to ${listing.quantity}`} />
          <div className="sm:col-span-3">
            <FormField as="textarea" rows={2} label="Note to the provider (optional)" name="consumerNote" value={form.consumerNote}
              onChange={handleChange} />
          </div>

          <div className="sm:col-span-3" aria-live="polite">
            {days !== null && total !== null && (
              <p className="text-sm">
                {days} day{days === 1 ? '' : 's'} × {Number(form.quantity)} unit{Number(form.quantity) === 1 ? '' : 's'} ·{' '}
                <strong>estimated total {total === 0 ? 'Free' : formatAzn(total)}</strong>
              </p>
            )}
            {valid && !checkIsCurrent && <p className="mt-1 text-sm text-slate-600">Checking availability…</p>}
            {checkError && <p className="mt-1 text-sm text-red-700">Could not check availability: {checkError.message}</p>}
            {valid && checkIsCurrent && check && (
              <p className={`mt-1 text-sm font-medium ${check.available ? 'text-green-700' : 'text-red-700'}`}>
                {check.available
                  ? `Available: ${check.availableQuantity} unit(s) are free on every one of these days.`
                  : availabilityMessage(check.reason, check.availableQuantity)}
              </p>
            )}
          </div>

          <div className="sm:col-span-3">
            <button type="submit" disabled={!canContinue}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
              Review request
            </button>
          </div>
        </form>
      )}

      <section className="mt-6">
        <h2 className="mb-2 text-lg font-semibold">Availability periods</h2>
        <AvailabilityList periods={periods} />
      </section>
    </div>
  )
}

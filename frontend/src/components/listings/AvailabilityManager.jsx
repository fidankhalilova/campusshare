import { useState } from 'react'
import { api } from '../../api/client.js'
import useResource from '../../hooks/useResource.js'
import FormField from '../common/FormField.jsx'
import Spinner from '../common/Spinner.jsx'
import ErrorMessage from '../common/ErrorMessage.jsx'
import AvailabilityList from './AvailabilityList.jsx'
import { fieldErrorsFrom } from '../../utils/apiErrors.js'
import { today, formatDate } from '../../utils/dates.js'
import { validatePeriodForm, periodToBody } from '../../utils/periodForm.js'

// Owner tool: create, edit and remove availability periods of one listing (M05.03).
// The backend decides what is allowed; the form only catches obvious mistakes early.

function explain(error) {
  if (error.code === 'SCHEDULE_CONFLICT') return 'This period overlaps another active period of the same listing.'
  if (error.code === 'ACTIVE_TRANSACTIONS_EXIST') {
    return 'Requests that are pending, approved or collected use this period, so its dates, capacity and status are locked.'
  }
  return error.message || 'The change failed. Please try again.'
}

// Create/edit form for one period. `initial` is the starting form; `onSubmit(form)` must throw on failure.
function PeriodForm({ initial, listing, existing, isEdit, onSubmit, onCancel }) {
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [banner, setBanner] = useState(null)
  const [saving, setSaving] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    if (saving) return
    const found = validatePeriodForm(form, { listing, existing, today: today(), isEdit })
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setSaving(true)
    setBanner(null)
    try {
      await onSubmit(form)
    } catch (error) {
      const fromServer = fieldErrorsFrom(error)
      if (Object.keys(fromServer).length > 0) setErrors(fromServer)
      setBanner(explain(error))
      setSaving(false)
    }
  }

  const field = (name) => ({ name, value: form[name], onChange: handleChange, error: errors[name] })

  return (
    <form noValidate onSubmit={submit} className="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 sm:grid-cols-4">
      <FormField label="Start date" type="date" required {...field('startDate')} />
      <FormField label="End date" type="date" required {...field('endDate')} />
      <FormField label="Capacity" inputMode="numeric" required hint={`1 to ${listing.quantity}`} {...field('capacity')} />
      <FormField as="select" label="Status" {...field('status')}>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </FormField>
      {banner && <p role="alert" className="text-sm text-red-700 sm:col-span-4">{banner}</p>}
      <div className="flex gap-2 sm:col-span-4">
        <button type="submit" disabled={saving}
          className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
          {saving ? 'Saving…' : isEdit ? 'Save period' : 'Add period'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-100">
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default function AvailabilityManager({ listing, onChanged }) {
  const { data: periods, loading, error, reload } = useResource(
    (signal) => api.get(`/listings/${listing.id}/availability`, undefined, signal).then((r) => r.data),
    [listing.id],
  )
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState(null)
  const [removing, setRemoving] = useState(null) // id being removed

  if (loading && !periods) return <Spinner label="Loading periods…" />
  if (error) return <ErrorMessage message={error.message} onRetry={reload} />

  // After any change: reload this list and tell the parent (it refreshes availability summaries).
  const refresh = () => {
    reload()
    onChanged?.()
  }

  const create = async (form) => {
    await api.post(`/listings/${listing.id}/availability`, periodToBody(form))
    setMessage({ type: 'success', text: 'Availability period added.' })
    refresh()
  }
  const update = (id) => async (form) => {
    await api.patch(`/availability/${id}`, periodToBody(form))
    setEditingId(null)
    setMessage({ type: 'success', text: 'Availability period saved.' })
    refresh()
  }
  const remove = async (period) => {
    if (removing) return
    setRemoving(period.id)
    setMessage(null)
    try {
      await api.delete(`/availability/${period.id}`)
      setMessage({ type: 'success', text: 'Availability period removed (periods with history are deactivated instead).' })
      refresh()
    } catch (err) {
      setMessage({ type: 'error', text: explain(err) })
    } finally {
      setRemoving(null)
    }
  }

  const sorted = [...periods].sort((a, b) => a.startDate.localeCompare(b.startDate))
  const newForm = { startDate: '', endDate: '', capacity: String(listing.quantity), status: 'active' }

  return (
    <section aria-label="Availability periods" className="grid gap-3">
      <h3 className="text-sm font-semibold">Availability periods</h3>
      <AvailabilityList periods={periods} />

      {sorted.length > 0 && (
        <ul className="grid gap-2">
          {sorted.map((period) => (
            <li key={period.id} className="rounded-md border border-slate-200 p-2">
              {editingId === period.id ? (
                <PeriodForm
                  isEdit
                  listing={listing}
                  existing={sorted.filter((p) => p.id !== period.id)}
                  initial={{ startDate: period.startDate, endDate: period.endDate, capacity: String(period.capacity), status: period.status }}
                  onSubmit={update(period.id)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>{formatDate(period.startDate)} – {formatDate(period.endDate)}</span>
                  <span className="flex gap-2">
                    <button type="button" onClick={() => setEditingId(period.id)}
                      className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium hover:bg-slate-100">
                      Edit
                    </button>
                    <button type="button" disabled={removing === period.id} onClick={() => remove(period)}
                      className="rounded-md border border-red-300 bg-white px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50">
                      {removing === period.id ? 'Removing…' : 'Remove'}
                    </button>
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {message && (
        <p role={message.type === 'error' ? 'alert' : 'status'}
          className={`text-sm ${message.type === 'error' ? 'text-red-700' : 'text-green-700'}`}>
          {message.text}
        </p>
      )}

      <div>
        <h4 className="mb-2 text-sm font-medium">Add a period</h4>
        {/* key resets the form after a successful add (periods.length changes) */}
        <PeriodForm key={sorted.length} listing={listing} existing={sorted} initial={newForm} onSubmit={create} />
      </div>
    </section>
  )
}

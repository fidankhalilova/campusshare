import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client.js'
import useResource from '../hooks/useResource.js'
import useListing from '../hooks/useListing.js'
import useCurrentUser from '../hooks/useCurrentUser.js'
import FormField from '../components/common/FormField.jsx'
import Spinner from '../components/common/Spinner.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import EmptyState from '../components/common/EmptyState.jsx'
import { CONDITIONS } from '../utils/listingFilters.js'
import { emptyListingForm, listingToForm, validateListingForm, formToBody, mapListingError } from '../utils/listingForm.js'

// Create (/my-listings/new) and edit (/my-listings/:id/edit) a listing (M05.02, M05.04, M05.05).
// This component only decides WHAT may be shown; <ListingFormFields> holds the form state.

function Message({ title, message, to, linkText }) {
  return (
    <div className="mx-auto max-w-xl p-4">
      <EmptyState title={title} message={message} action={<Link to={to} className="text-blue-700 underline">{linkText}</Link>} />
    </div>
  )
}

export default function ListingForm() {
  const { id } = useParams() // undefined on /my-listings/new
  const isEdit = Boolean(id)
  const { currentUser } = useCurrentUser()
  const categories = useResource((signal) => api.get('/categories', undefined, signal).then((r) => r.data), [])
  const loaded = useListing(id) // in create mode id is undefined, so nothing is loaded

  if (!currentUser) return <Spinner label="Loading user…" />
  if (categories.loading && !categories.data) return <Spinner label="Loading form…" />
  if (categories.error) return <ErrorMessage message={categories.error.message} onRetry={categories.reload} />

  if (!isEdit) {
    if (!currentUser.roles.includes('provider')) {
      return <Message title="Providers only" message="Only providers can create listings." to="/" linkText="Back to listings" />
    }
    return (
      <ListingFormFields
        key={currentUser.id}
        listingId={null}
        initial={emptyListingForm(currentUser.attributes?.collectionLocation ?? '')}
        categories={categories.data}
      />
    )
  }

  if (loaded.loading && !loaded.listing) return <Spinner label="Loading listing…" />
  if (loaded.error) return <ErrorMessage message={loaded.error.message} onRetry={loaded.reload} />
  if (loaded.notFound || !loaded.listing) {
    return <Message title="Listing not found" message="There is nothing to edit here." to="/my-listings" linkText="Back to my listings" />
  }
  // Owner-only editing (M05.05). The API also answers 403 if this check were bypassed.
  if (loaded.listing.providerId !== currentUser.id) {
    return <Message title="Not your listing" message="You can only edit listings you created." to={`/listings/${id}`} linkText="View the listing" />
  }
  if (loaded.listing.status === 'archived') {
    return <Message title="Archived listing" message="Archived listings are kept for history and cannot be edited." to="/my-listings" linkText="Back to my listings" />
  }
  return (
    <ListingFormFields
      key={loaded.listing.id}
      listingId={loaded.listing.id}
      initial={listingToForm(loaded.listing)}
      categories={categories.data}
    />
  )
}

function ListingFormFields({ listingId, initial, categories }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(initial)
  const [fieldErrors, setFieldErrors] = useState({})
  const [banner, setBanner] = useState(null)
  const [saving, setSaving] = useState(false)
  const isEdit = Boolean(listingId)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return // duplicate-submit guard
    const errors = validateListingForm(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) {
      setBanner('Please fix the highlighted fields.')
      return
    }
    setSaving(true)
    setBanner(null)
    try {
      const body = formToBody(form)
      if (isEdit) await api.patch(`/listings/${listingId}`, body)
      else await api.post('/listings', body)
      navigate('/my-listings', {
        state: { flash: isEdit ? 'Listing saved.' : 'Listing created. Open "Manage" to add an availability period so people can request it.' },
      })
    } catch (err) {
      const mapped = mapListingError(err)
      setFieldErrors(mapped.fieldErrors)
      setBanner(mapped.banner)
      setSaving(false) // stay on the page so the user can fix and retry
    }
  }

  const field = (name) => ({ name, value: form[name], onChange: handleChange, error: fieldErrors[name] })

  return (
    <div className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-bold">{isEdit ? 'Edit listing' : 'New listing'}</h1>

      {banner && (
        <div role="alert" className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">{banner}</div>
      )}

      <form noValidate onSubmit={handleSubmit} className="mt-4 grid gap-4 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField label="Title" required {...field('title')} />
        </div>
        <div className="sm:col-span-2">
          <FormField as="textarea" rows={4} label="Description" required {...field('description')} />
        </div>

        <FormField as="select" label="Category" required {...field('categoryId')}>
          <option value="">Choose…</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </FormField>
        <FormField as="select" label="Condition" required {...field('condition')}>
          {CONDITIONS.map((c) => (
            <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>
          ))}
        </FormField>

        <FormField label="Daily price (AZN)" required inputMode="decimal" hint="0 means free lending." {...field('price')} />
        <FormField label="Units available" required inputMode="numeric" {...field('quantity')} />
        <FormField label="Maximum rental days" required inputMode="numeric" {...field('maxRentalDays')} />
        <FormField as="select" label="Listing status" {...field('status')}
          hint="Inactive listings are hidden and cannot receive requests.">
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </FormField>

        <div className="sm:col-span-2">
          <FormField label="Collection location" required {...field('collectionLocation')} />
        </div>
        <div className="sm:col-span-2">
          <FormField as="textarea" rows={2} label="Restrictions (optional)" {...field('restrictions')} />
        </div>
        <div className="sm:col-span-2">
          <FormField as="textarea" rows={3} label="Images" required hint="One per line: /images/campus-share.svg or an https link."
            {...field('imagesText')} />
        </div>

        <div className="flex gap-2 sm:col-span-2">
          <button type="submit" disabled={saving}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create listing'}
          </button>
          <Link to="/my-listings" className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}

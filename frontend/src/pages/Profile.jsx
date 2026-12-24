import { useState } from 'react'
import { api } from '../api/client.js'
import useResource from '../hooks/useResource.js'
import useCurrentUser from '../hooks/useCurrentUser.js'
import FormField from '../components/common/FormField.jsx'
import Spinner from '../components/common/Spinner.jsx'
import ErrorMessage from '../components/common/ErrorMessage.jsx'
import { fieldErrorsFrom, errorText } from '../utils/apiErrors.js'
import { isValidImageValue, resolveImageUrl } from '../utils/images.js'

// Personal profile (M01.04): GET /users/me, edit, PATCH /users/me.
const MAX_TEXT = 2000 // backend limit for free text

// API user -> form values (all strings so inputs stay controlled).
function toForm(user) {
  const a = user.attributes ?? {}
  return {
    name: user.name ?? '',
    bio: user.bio ?? '',
    location: user.location ?? '',
    avatarUrl: user.avatarUrl ?? '',
    universityAffiliation: a.universityAffiliation ?? '',
    communityMembership: a.communityMembership ?? '',
    collectionLocation: a.collectionLocation ?? '',
  }
}

// Form values -> PATCH body. The backend rejects unknown keys, so send exactly these.
function toPatchBody(form) {
  return {
    name: form.name.trim(),
    bio: form.bio.trim(),
    location: form.location.trim(),
    avatarUrl: form.avatarUrl.trim() || null,
    attributes: {
      universityAffiliation: form.universityAffiliation.trim(),
      communityMembership: form.communityMembership.trim(),
      collectionLocation: form.collectionLocation.trim(),
    },
  }
}

// Same rules as backend/src/validation.js updateProfile.
function validate(form) {
  const errors = {}
  if (!form.name.trim()) errors.name = 'Name is required'
  else if (form.name.trim().length > 120) errors.name = 'Name must be at most 120 characters'
  for (const key of ['bio', 'location', 'universityAffiliation', 'communityMembership', 'collectionLocation']) {
    if (form[key].length > MAX_TEXT) errors[key] = `At most ${MAX_TEXT} characters`
  }
  if (form.avatarUrl.trim() && !isValidImageValue(form.avatarUrl.trim())) {
    errors.avatarUrl = 'Use an http(s) link or a path like /images/campus-share.svg'
  }
  return errors
}

export default function Profile() {
  const { currentUser, refreshUsers } = useCurrentUser()
  const userId = currentUser?.id

  // Reloads when the selected account changes (M01.05).
  const { data: user, loading, error, reload } = useResource(
    (signal) => (userId ? api.get('/users/me', undefined, signal).then((r) => r.data) : Promise.reject(new Error('No user selected'))),
    [userId],
  )

  if (!userId) return <Spinner label="Loading user…" />
  if (loading && !user) return <Spinner label="Loading profile…" />
  if (error) return <ErrorMessage message={errorText(error)} onRetry={reload} />
  if (!user) return null

  // key={user.id}: switching accounts restarts the form with that user's data.
  return <ProfileForm key={user.id} user={user} onSaved={refreshUsers} reload={reload} />
}

function ProfileForm({ user, onSaved, reload }) {
  const [form, setForm] = useState(() => toForm(user))
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [banner, setBanner] = useState(null) // { type: 'success' | 'error', text }

  // Derived, not stored: has the user changed anything?
  const initial = toForm(user)
  const isDirty = Object.keys(initial).some((key) => initial[key] !== form[key])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value })) // new object, no mutation
    setFieldErrors((prev) => ({ ...prev, [name]: undefined })) // clear that field's error
    setBanner(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (saving) return // duplicate-submit guard
    const errors = validate(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSaving(true)
    setBanner(null)
    try {
      const { data: saved } = await api.patch('/users/me', toPatchBody(form))
      setForm(toForm(saved)) // show exactly what the server stored
      setBanner({ type: 'success', text: 'Profile saved.' })
      onSaved?.() // header name refresh
      reload() // refresh `user`, so "unsaved changes" is computed against the saved data
    } catch (err) {
      // 422 -> show under the matching field; anything else -> banner.
      const fromServer = fieldErrorsFrom(err)
      if (Object.keys(fromServer).length > 0) {
        setFieldErrors(fromServer)
        setBanner({ type: 'error', text: 'Please fix the highlighted fields.' })
      } else {
        setBanner({ type: 'error', text: errorText(err) })
      }
    } finally {
      setSaving(false)
    }
  }

  const avatar = form.avatarUrl.trim() && isValidImageValue(form.avatarUrl.trim()) ? resolveImageUrl(form.avatarUrl.trim()) : ''

  return (
    <div className="mx-auto max-w-2xl p-4">
      <h1 className="text-2xl font-bold">My profile</h1>
      <p className="mt-1 text-sm text-slate-600">
        Roles:{' '}
        {user.roles.map((role) => (
          <span key={role} className="mr-1 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium capitalize">
            {role}
          </span>
        ))}
        <span className="text-slate-500">(roles cannot be edited)</span>
      </p>

      {banner && (
        <div
          role={banner.type === 'error' ? 'alert' : 'status'}
          className={`mt-4 rounded-md border p-3 text-sm ${
            banner.type === 'success' ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {banner.text}
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} className="mt-4 grid gap-4 rounded-lg border border-slate-200 bg-white p-4">
        <FormField label="Name" name="name" value={form.name} onChange={handleChange} error={fieldErrors.name} required />
        <FormField as="textarea" rows={3} label="Bio" name="bio" value={form.bio} onChange={handleChange} error={fieldErrors.bio} />
        <FormField label="City / location" name="location" value={form.location} onChange={handleChange} error={fieldErrors.location} />
        <FormField
          label="University affiliation"
          name="universityAffiliation"
          value={form.universityAffiliation}
          onChange={handleChange}
          error={fieldErrors.universityAffiliation}
        />
        <FormField
          label="Community membership"
          name="communityMembership"
          value={form.communityMembership}
          onChange={handleChange}
          error={fieldErrors.communityMembership}
        />
        <FormField
          label="Collection location"
          name="collectionLocation"
          value={form.collectionLocation}
          onChange={handleChange}
          error={fieldErrors.collectionLocation}
          hint="Where borrowers usually collect your items."
        />
        <FormField
          label="Avatar image link"
          name="avatarUrl"
          value={form.avatarUrl}
          onChange={handleChange}
          error={fieldErrors.avatarUrl}
          hint="Optional. Leave empty for no avatar."
        />
        {avatar && <img src={avatar} alt="Avatar preview" className="h-16 w-16 rounded-full border object-cover" />}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving || !isDirty}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          <button
            type="button"
            disabled={saving || !isDirty}
            onClick={() => {
              setForm(toForm(user))
              setFieldErrors({})
              setBanner(null)
            }}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Discard
          </button>
        </div>
      </form>
    </div>
  )
}

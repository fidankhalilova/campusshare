import FormField from '../common/FormField.jsx'
import { CONDITIONS, cleanFilters, validateFilters } from '../../utils/listingFilters.js'

// Controlled filter form for Discovery. It owns no filter state and fetches nothing:
//   filters    current filter object (see utils/listingFilters.js)
//   categories [{ id, name }] for the category select
//   onChange   called with a clean filter object whenever any control changes
//   onReset    optional; called by the Reset button (defaults to onChange({}))
export default function FilterBar({ filters = {}, categories = [], onChange, onReset }) {
  const errors = validateFilters(filters) // derived on every render, not stored in state
  const hasFilters = Object.keys(cleanFilters(filters)).length > 0

  // Emit a new object; never mutate the `filters` prop.
  const update = (name, value) => onChange(cleanFilters({ ...filters, [name]: value }))
  const handle = (e) => update(e.target.name, e.target.value)

  const reset = () => (onReset ? onReset() : onChange({}))

  return (
    <form
      noValidate
      onSubmit={(e) => e.preventDefault()}
      aria-label="Filter listings"
      className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <FormField label="Search" name="search" type="search" value={filters.search ?? ''} onChange={handle}
        placeholder="Title or description" />

      <FormField as="select" label="Category" name="categoryId" value={filters.categoryId ?? ''} onChange={handle}>
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </FormField>

      <FormField as="select" label="Condition" name="condition" value={filters.condition ?? ''} onChange={handle}>
        <option value="">Any condition</option>
        {CONDITIONS.map((c) => (
          <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>
        ))}
      </FormField>

      <FormField label="Min daily price (AZN)" name="minPrice" inputMode="decimal" value={filters.minPrice ?? ''}
        onChange={handle} error={errors.minPrice} placeholder="0" />

      <FormField label="Max daily price (AZN)" name="maxPrice" inputMode="decimal" value={filters.maxPrice ?? ''}
        onChange={handle} error={errors.maxPrice} placeholder="Any" />

      <FormField label="Needs at least this many days allowed" name="maxRentalDays" inputMode="numeric"
        value={filters.maxRentalDays ?? ''} onChange={handle} error={errors.maxRentalDays} placeholder="e.g. 5" />

      <FormField label="Rental start" name="startDate" type="date" value={filters.startDate ?? ''} onChange={handle}
        error={errors.startDate} />

      <FormField label="Rental end" name="endDate" type="date" value={filters.endDate ?? ''} onChange={handle}
        error={errors.endDate} hint="With both dates set, only listings free for the whole period are shown." />

      <label className="flex items-center gap-2 text-sm font-medium text-slate-800">
        <input
          type="checkbox"
          name="available"
          checked={Boolean(filters.available)}
          onChange={(e) => update('available', e.target.checked)}
          className="h-4 w-4"
        />
        Available to request now
      </label>

      <div className="flex items-end sm:col-span-2 lg:col-span-3 lg:justify-end">
        <button
          type="button"
          onClick={reset}
          disabled={!hasFilters}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset filters
        </button>
      </div>
    </form>
  )
}

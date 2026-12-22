import { useId } from 'react'

// Reusable controlled field: label + input/textarea/select + hint + error.
// The parent owns `value` and `onChange` (controlled form, T07).
// Pass <option> elements as children when as="select".
export default function FormField({
  label,
  name,
  value,
  onChange,
  error,
  hint,
  required = false,
  as = 'input',
  type = 'text',
  children,
  ...rest
}) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const Control = as

  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined
  const border = error ? 'border-red-500' : 'border-slate-300'

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-slate-800">
        {label}
        {required && <span aria-hidden="true" className="text-red-600"> *</span>}
      </label>
      <Control
        id={id}
        name={name}
        value={value}
        onChange={onChange}
        // <input> needs a type; <textarea>/<select> must not get one.
        {...(as === 'input' ? { type } : {})}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 ${border} disabled:bg-slate-100`}
        {...rest}
      >
        {as === 'select' ? children : undefined}
      </Control>
      {hint && (
        <p id={hintId} className="text-xs text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

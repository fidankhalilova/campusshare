// Loading indicator. role="status" lets screen readers announce the label.
export default function Spinner({ label = 'Loading…', className = '' }) {
  return (
    <div role="status" className={`flex items-center justify-center gap-3 p-6 text-slate-600 ${className}`}>
      <span
        aria-hidden="true"
        className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600"
      />
      <span className="text-sm">{label}</span>
    </div>
  )
}

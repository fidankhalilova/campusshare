// "Nothing here" message with an optional action (button or link) as `action`.
export default function EmptyState({ title, message, action, className = '' }) {
  return (
    <div className={`rounded-md border border-dashed border-slate-300 bg-white p-8 text-center ${className}`}>
      <p className="text-base font-semibold text-slate-800">{title}</p>
      {message && <p className="mt-1 text-sm text-slate-600">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

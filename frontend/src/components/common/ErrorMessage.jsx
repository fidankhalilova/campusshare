// Error box. `message` is a string (e.g. error.message from the API client).
// Pass `onRetry` to show a retry button.
export default function ErrorMessage({ message, title = 'Something went wrong', onRetry, className = '' }) {
  if (!message) return null
  return (
    <div role="alert" className={`rounded-md border border-red-200 bg-red-50 p-4 text-red-800 ${className}`}>
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
        >
          Try again
        </button>
      )}
    </div>
  )
}

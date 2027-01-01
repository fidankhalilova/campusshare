import { Link } from "react-router-dom";
import { formatAzn } from "../../utils/money";

export default function BundleResults({ results, onDismiss }) {
  const sent = results.filter((r) => r.ok);
  const failed = results.filter((r) => !r.ok);

  const summary =
    failed.length === 0
      ? `All ${results.length} requests were sent.`
      : sent.length === 0
        ? "No request was sent."
        : `${sent.length} of ${results.length} requests were sent, ${failed.length} failed.`;

  return (
    <section
      aria-labelledby="bundle-results-heading"
      className={`rounded-lg border p-4 ${failed.length ? "border-amber-200 bg-amber-50" : "border-green-200 bg-green-50"}`}
    >
      <h2 id="bundle-results-heading" className="font-semibold" role="status">
        {summary}
      </h2>
      <ul className="mt-2 space-y-1 text-sm">
        {results.map((r) => (
          <li key={r.listingId}>
            <span className="font-medium">{r.title ?? r.listingId}</span>
            {": "}
            {r.ok ? (
              <>
                request sent ({r.totalPrice === 0 ? "free" : formatAzn(r.totalPrice)}).{" "}
                <Link to={`/transactions/${r.transactionId}`} className="text-blue-700 underline">
                  View request
                </Link>
              </>
            ) : (
              <span role="alert" className="text-red-700">
                failed. {r.message}
              </span>
            )}
          </li>
        ))}
      </ul>
      {failed.length > 0 && (
        <p className="mt-2 text-sm">
          The failed resources stay in your bundle. Check them again and send them when they are available.
        </p>
      )}
      <button type="button" onClick={onDismiss} className="mt-3 text-sm text-blue-700 underline">
        Close
      </button>
    </section>
  );
}
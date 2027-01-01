import { Link } from "react-router-dom";
import { formatAzn } from "../../utils/money";
import { describeReason } from "../../utils/bundle";

function clampQuantity(raw, listing) {
  const q = Math.floor(Number(raw)) || 1;
  return Math.max(1, Math.min(q, listing?.quantity ?? q));
}

export default function BundleTable({
  items,
  listingsById,
  checksById,
  checking = false,
  totals,
  days = 0,
  onQuantityChange,
  onRemove,
  disabled = false,
}) {
  const showChecks = Boolean(checksById);
  const columns = showChecks ? 6 : 4;

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
      <table className="w-full min-w-136 text-left text-sm">
        <caption className="sr-only">Resources in your bundle</caption>
        <thead className="bg-gray-50 text-xs uppercase text-gray-600">
          <tr>
            <th scope="col" className="px-3 py-2">Resource</th>
            <th scope="col" className="px-3 py-2">Price</th>
            <th scope="col" className="px-3 py-2">Quantity</th>
            {showChecks && <th scope="col" className="px-3 py-2">Availability</th>}
            {showChecks && <th scope="col" className="px-3 py-2 text-right">Estimated cost</th>}
            <th scope="col" className="px-3 py-2"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody className={checking ? "opacity-60" : ""}>
          {items.map((item) => {
            const listing = listingsById[item.listingId];
            const missing = listing?.missing;
            const check = checksById?.[item.listingId];
            return (
              <tr key={item.listingId} className="border-t border-gray-100 align-top">
                <td className="px-3 py-2 font-medium">
                  {!listing ? (
                    "Loading…"
                  ) : missing ? (
                    "Unknown resource"
                  ) : (
                    <Link to={`/listings/${listing.id}`} className="hover:underline">
                      {listing.title}
                    </Link>
                  )}
                </td>
                <td className="px-3 py-2">
                  {listing && !missing
                    ? listing.price === 0
                      ? "Free"
                      : `${formatAzn(listing.price)} / day`
                    : "—"}
                </td>
                <td className="px-3 py-2">
                  <label>
                    <span className="sr-only">Quantity</span>
                    <input
                      type="number"
                      min={1}
                      max={listing?.quantity}
                      value={item.quantity}
                      disabled={disabled || !listing || missing}
                      onChange={(e) => onQuantityChange(item.listingId, clampQuantity(e.target.value, listing))}
                      className="w-16 rounded border border-gray-300 px-2 py-1"
                    />
                  </label>
                </td>
                {showChecks && (
                  <td className="px-3 py-2">
                    {missing ? (
                      <span className="text-red-700">This listing no longer exists.</span>
                    ) : !check ? (
                      <span className="text-gray-500">Checking…</span>
                    ) : check.available ? (
                      <span className="text-green-800">Available</span>
                    ) : (
                      <span className="text-red-700">Unavailable: {describeReason(check.reason, check)}</span>
                    )}
                  </td>
                )}
                {showChecks && (
                  <td className="px-3 py-2 text-right">
                    {check ? (check.cost === 0 ? "Free" : formatAzn(check.cost)) : "—"}
                  </td>
                )}
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => onRemove(item.listingId)}
                    disabled={disabled}
                    aria-label={`Remove ${listing?.title ?? "resource"} from the bundle`}
                    className="text-blue-700 underline disabled:opacity-50"
                  >
                    Remove
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
        {showChecks && totals && (
          <tfoot className="border-t border-gray-200 bg-gray-50">
            <tr>
              <th scope="row" colSpan={columns - 2} className="px-3 py-2 text-right font-medium">
                Combined total{days ? ` for ${days} ${days === 1 ? "day" : "days"}` : ""}
              </th>
              <td className="px-3 py-2 text-right font-semibold">{formatAzn(totals.all)}</td>
              <td />
            </tr>
            {totals.unavailableCount > 0 && (
              <tr>
                <th scope="row" colSpan={columns - 2} className="px-3 py-2 text-right font-medium">
                  Available items only ({totals.availableCount})
                </th>
                <td className="px-3 py-2 text-right font-semibold">{formatAzn(totals.available)}</td>
                <td />
              </tr>
            )}
          </tfoot>
        )}
      </table>
    </div>
  );
}
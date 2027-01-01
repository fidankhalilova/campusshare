import { useState } from "react";
import Spinner from "../common/Spinner";
import ErrorMessage from "../common/ErrorMessage";
import { useDailyAvailability } from "../../hooks/useDailyAvailability";
import { addDays, formatDayLabel, todayISO } from "../../utils/calendar";

const DAYS = 14;

const GRAY = "border-gray-200 bg-gray-100 text-gray-500";
const GREEN = "border-green-200 bg-green-50 text-green-800";
const AMBER = "border-amber-200 bg-amber-50 text-amber-800";
const RED = "border-red-200 bg-red-50 text-red-800";

// one day's check result -> text and colours
function describeDay({ availableQuantity, reason }, capacity) {
  if (reason === "AVAILABILITY_EXPIRED") return { text: "Past", style: GRAY };
  if (reason === "LISTING_INACTIVE") return { text: "Listing inactive", style: GRAY };
  if (reason === "AVAILABILITY_INACTIVE" || reason === "OUTSIDE_AVAILABILITY")
    return { text: "Not offered", style: GRAY };
  if (availableQuantity === 0) return { text: "Fully booked", style: RED };
  const partial = capacity != null && availableQuantity < capacity;
  return { text: `${availableQuantity} free`, style: partial ? AMBER : GREEN };
}

/**
 * Date-by-date availability for a listing.
 * capacity: total units, used to show partly booked days.
 * refreshKey: change it to reload after an operation.
 * onSelectDate: called with the date when a bookable day is clicked.
 */

export default function AvailabilityGrid({ listingId, capacity, refreshKey = 0, onSelectDate }) {
  const today = todayISO();
  const [startDate, setStartDate] = useState(today);
  const { cells, loading, error, refetch } = useDailyAvailability(listingId, startDate, DAYS, refreshKey);

  const goBack = () => {
    const previous = addDays(startDate, -DAYS);
    setStartDate(previous < today ? today : previous);
  };

  return (
    <section aria-labelledby="availability-heading" className="mt-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 id="availability-heading" className="text-xl font-semibold">Availability</h2>
        <div className="flex items-center gap-2 text-sm">
          <button
            type="button"
            onClick={goBack}
            disabled={startDate <= today}
            className="rounded border border-gray-300 bg-white px-3 py-1 disabled:opacity-40"
          >
            Earlier
          </button>
          <label className="flex items-center gap-1">
            <span className="sr-only">Start date</span>
            <input
              type="date"
              value={startDate}
              min={today}
              onChange={(e) => e.target.value && setStartDate(e.target.value)}
              className="rounded border border-gray-300 px-2 py-1"
            />
          </label>
          <button
            type="button"
            onClick={() => setStartDate(addDays(startDate, DAYS))}
            className="rounded border border-gray-300 bg-white px-3 py-1"
          >
            Later
          </button>
        </div>
      </div>

      {error ? (
        <ErrorMessage message={error.message} onRetry={refetch} />
      ) : loading && cells.length === 0 ? (
        <Spinner />
      ) : (
        <ul
          aria-busy={loading}
          className={`grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7 ${loading ? "opacity-60" : ""}`}
        >
          {cells.map((cell) => {
            const { text, style } = describeDay(cell, capacity);
            const bookable = cell.availableQuantity > 0;
            const body = (
              <>
                <span className="block text-xs">{formatDayLabel(cell.date)}</span>
                <span className="block font-medium">{text}</span>
              </>
            );
            return (
              <li key={cell.date} className={`rounded border p-2 text-center text-sm ${style}`}>
                {onSelectDate && bookable ? (
                  <button type="button" onClick={() => onSelectDate(cell.date)} className="w-full">
                    {body}
                  </button>
                ) : (
                  body
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-2 text-sm text-gray-600">
        Each day is checked separately. A rental needs at least one free unit on every day of its period.
      </p>
    </section>
  );
}
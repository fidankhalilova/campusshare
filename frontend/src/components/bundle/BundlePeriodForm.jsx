import { todayISO, validatePeriod } from "../../utils/calendar";

export default function BundlePeriodForm({ startDate, endDate, onChange }) {
  const today = todayISO();
  const error = startDate || endDate ? validatePeriod(startDate, endDate, today) : null;

  return (
    <fieldset className="rounded-lg border border-gray-200 bg-white p-4">
      <legend className="px-1 text-sm font-semibold">Rental period for all resources</legend>
      <div className="flex flex-wrap gap-4">
        <label className="text-sm">
          Start date
          <input
            type="date"
            value={startDate}
            min={today}
            onChange={(e) => onChange(e.target.value, endDate)}
            className="mt-1 block rounded border border-gray-300 px-2 py-1"
          />
        </label>
        <label className="text-sm">
          End date
          <input
            type="date"
            value={endDate}
            min={startDate || today}
            onChange={(e) => onChange(startDate, e.target.value)}
            className="mt-1 block rounded border border-gray-300 px-2 py-1"
          />
        </label>
      </div>
      <p className="mt-2 text-xs text-gray-600">
        Both dates count. A one-day rental uses the same start and end date.
      </p>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}
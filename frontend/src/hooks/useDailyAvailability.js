import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";
import { addDays } from "../utils/calendar";

// Change refreshKey to force a reload after a request was made or a status changed (M08.03).

export function useDailyAvailability(listingId, startDate, days = 14, refreshKey = 0) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ key: null, cells: [], error: null });
  const key = `${listingId}|${startDate}|${days}|${refreshKey}|${tick}`;

  useEffect(() => {
    let cancelled = false;
    const dates = Array.from({ length: days }, (_, i) => addDays(startDate, i));
    Promise.all(
      dates.map((date) =>
        api
          .get(`/listings/${listingId}/availability/check`, {
            quantity: 1,
            startDate: date,
            endDate: date,
          })
          .then(({ data }) => ({
            date,
            availableQuantity: data.availableQuantity,
            reason: data.reason,
          }))
      )
    )
      .then((cells) => !cancelled && setResult({ key, cells, error: null }))
      .catch((error) => !cancelled && setResult({ key, cells: [], error }));
    return () => {
      cancelled = true;
    };
  }, [key, listingId, startDate, days]);

  const refetch = useCallback(() => setTick((n) => n + 1), []);
  const loading = result.key !== key;

  return { cells: result.cells, loading, error: loading ? null : result.error, refetch };
}
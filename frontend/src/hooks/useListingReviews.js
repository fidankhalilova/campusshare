import { useCallback, useEffect, useState } from "react";
import { fetchAllPages } from "../api/fetchAllPages";

/** All reviews of one listing (every page). */
export function useListingReviews(listingId) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ key: null, reviews: [], error: null });
  const key = `${listingId}#${tick}`;

  useEffect(() => {
    let cancelled = false;
    fetchAllPages("/reviews", { listingId })
      .then((reviews) => !cancelled && setResult({ key, reviews, error: null }))
      .catch((error) => !cancelled && setResult({ key, reviews: [], error }));
    return () => {
      cancelled = true;
    };
  }, [listingId, key]);

  const refetch = useCallback(() => setTick((n) => n + 1), []);
  const loading = result.key !== key;

  return { reviews: result.reviews, loading, error: loading ? null : result.error, refetch };
}
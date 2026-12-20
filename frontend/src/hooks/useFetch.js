import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client";

/**
 * GET a path and track loading / error state.
 * useFetch("/listings", { page: 1 }) -> { data, pagination, loading, error, refetch }
 * Pass a falsy path to skip the request.
 */

export function useFetch(path, params) {
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, pagination: null, error: null });

  const paramsKey = JSON.stringify(params ?? {});
  const requestKey = `${path}?${paramsKey}#${tick}`;

  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api
      .get(path, JSON.parse(paramsKey), controller.signal)
      .then((res) =>
        setResult({ key: requestKey, data: res.data, pagination: res.pagination ?? null, error: null })
      )
      .catch((err) => {
        if (err.name === "AbortError") return; // a newer request replaced this one
        setResult({ key: requestKey, data: null, pagination: null, error: err });
      });
    return () => controller.abort();
  }, [path, paramsKey, requestKey]);

  const refetch = useCallback(() => setTick((n) => n + 1), []);

  const loading = Boolean(path) && result.key !== requestKey;

  return {
    data: result.data, // keeps the previous page visible while the next one loads
    pagination: result.pagination,
    loading,
    error: loading ? null : result.error,
    refetch,
  };
}
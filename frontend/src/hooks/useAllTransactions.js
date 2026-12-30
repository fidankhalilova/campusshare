import { useCallback, useEffect, useState } from "react";
import { fetchAllPages } from "../api/fetchAllPages";

// Loads every transaction of the current user, not only one page.
export function useAllTransactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false; // ignore the answer if the page was closed
    fetchAllPages("/transactions")
      .then((list) => {
        if (!cancelled) setTransactions(list);
      })
      .catch((err) => {
        if (!cancelled) setError(err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const refetch = useCallback(() => {
    setLoading(true);
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  return { transactions, loading, error, refetch };
}

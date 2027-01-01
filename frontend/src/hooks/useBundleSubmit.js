import { useCallback, useRef, useState } from "react";
import { api } from "../api/client";

/**
 * Sends one ordinary POST /transactions per bundle item and reports every outcome.
 * rows: [{ listingId, title, availabilityId, quantity }]
 */
export function useBundleSubmit() {
  const busy = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);

  const submit = useCallback(async (rows, startDate, endDate) => {
    if (busy.current) return null;
    busy.current = true;
    setSubmitting(true);
    try {
      const outcomes = await Promise.allSettled(
        rows.map((row) =>
          api.post("/transactions", {
            listingId: row.listingId,
            availabilityId: row.availabilityId,
            quantity: row.quantity,
            requestDetails: { startDate, endDate },
          }),
        ),
      );
      const list = outcomes.map((o, i) =>
        o.status === "fulfilled"
          ? {
              listingId: rows[i].listingId,
              title: rows[i].title,
              ok: true,
              transactionId: o.value.data.id,
              totalPrice: o.value.data.totalPrice,
            }
          : {
              listingId: rows[i].listingId,
              title: rows[i].title,
              ok: false,
              message: o.reason?.message ?? "The request failed.",
            },
      );
      setResults(list);
      return list;
    } finally {
      busy.current = false;
      setSubmitting(false);
    }
  }, []);

  const reset = useCallback(() => setResults(null), []);

  return { submit, submitting, results, reset };
}
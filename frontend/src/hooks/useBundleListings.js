import { useEffect, useState } from "react";
import { api } from "../api/client";

const NONE = {};

export function useBundleListings(ids) {
  const key = ids.join(",");
  const [result, setResult] = useState({ key: null, byId: NONE });

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    Promise.all(
      key.split(",").map((id) =>
        api
          .get(`/listings/${id}`)
          .then(({ data }) => [id, data])
          .catch((err) => [id, { id, missing: true, error: err.message }]),
      ),
    ).then((entries) => {
      if (!cancelled) setResult({ key, byId: Object.fromEntries(entries) });
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  return { byId: key ? result.byId : NONE, loading: Boolean(key) && result.key !== key };
}
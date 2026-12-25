import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { DEFAULT_SORT, FILTER_KEYS, SORT_OPTIONS } from "../utils/listingFilters";

/** Reads and writes the discovery criteria */
export function useListingFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => {
    const f = {};
    FILTER_KEYS.forEach((key) => { f[key] = searchParams.get(key) ?? ""; });
    return f;
  }, [searchParams]);

  const rawSort = searchParams.get("sort");
  const sort = SORT_OPTIONS.some((o) => o.value === rawSort) ? rawSort : DEFAULT_SORT;
  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);
  const hasCriteria = FILTER_KEYS.some((k) => filters[k] !== "") || searchParams.has("sort");

  const setFilters = useCallback(
    (changes) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(changes).forEach(([key, value]) => {
            if (value === "" || value == null) next.delete(key);
            else next.set(key, String(value));
          });
          next.delete("page");
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

    const replaceFilters = useCallback(
        (nextFilters) => {
            setSearchParams(
                (prev) => {
                    const next = new URLSearchParams(prev);
                    FILTER_KEYS.forEach((key) => {
                        const value = nextFilters[key];
                        if (value === "" || value == null || value === false) next.delete(key);
                        else next.set(key, String(value));
                    });
                    next.delete("page");
                    return next;
                },
                { replace: true }
            );
        },
        [setSearchParams]
    );

    const setPage = useCallback(
        (p, { replace = false } = {}) => {
            setSearchParams(
                (prev) => {
                    const next = new URLSearchParams(prev);
                    if (p <= 1) next.delete("page");
                    else next.set("page", String(p));
                    return next;
                },
                { replace }
            );
        },
        [setSearchParams]
    );

  const resetFilters = useCallback(() => setSearchParams({}, { replace: true }), [setSearchParams]);

    return { filters, sort, page, hasCriteria, setFilters, replaceFilters, setPage, resetFilters };
}
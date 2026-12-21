import { useState } from "react";
import { useFetch } from "./useFetch";

/**
 * Server-side paginated listings.
 * filters: { search, categoryId, minPrice, maxPrice, available, condition, startDate, endDate, maxRentalDays, sort, order }
 */
export function usePaginatedListings(filters, limit = 12) {
  const [page, setPage] = useState(1);

  // reset to page 1 when the criteria change (M02.06) by adjusting state during render
  const filtersKey = JSON.stringify(filters);
  const [prevKey, setPrevKey] = useState(filtersKey);
  if (prevKey !== filtersKey) {
    setPrevKey(filtersKey);
    setPage(1);
  }

  const { data, pagination, loading, error, refetch } = useFetch("/listings", {
    ...filters,
    page,
    limit,
  });

  return { listings: data ?? [], pagination, page, setPage, loading, error, refetch };
}
import { useMemo } from "react";
import { useFetch } from "./useFetch";
import { buildListingQuery } from "../utils/listingFilters";

/** Server-side paginated listings for the given filters, sort and page. */
export function usePaginatedListings({ filters, sort, page, limit = 12 }) {
    const { params, errors } = useMemo(() => buildListingQuery(filters, sort), [filters, sort]);
    const { data, pagination, loading, error, refetch } = useFetch("/listings", {
        ...params,
        page,
        limit,
    });
    return { listings: data ?? [], pagination, loading, error, refetch, filterErrors: errors };
}
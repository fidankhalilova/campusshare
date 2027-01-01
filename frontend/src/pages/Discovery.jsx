import FavouriteButton from "../components/listings/FavouriteButton";
import ListingCard from "../components/listings/ListingCard";
import FilterBar from "../components/listings/FilterBar";
import SortSelect from "../components/listings/SortSelect";
import Spinner from "../components/common/Spinner";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import Pagination from "../components/common/Pagination";
import BundleButton from "../components/bundle/BundleButton";
import { useFetch } from "../hooks/useFetch";
import { useEffect } from "react";
import { useListingFilters } from "../hooks/useListingFilters";
import { usePaginatedListings } from "../hooks/usePaginatedListings";

export default function Discovery() {
  const { filters, sort, page, hasCriteria, setFilters, replaceFilters, setPage, resetFilters } = useListingFilters();
  const { data: categories } = useFetch("/categories");
  const { listings, pagination, loading, error, refetch, filterErrors } = usePaginatedListings({
    filters, sort, page,
  });

  useEffect(() => {
    if (!loading && pagination && pagination.totalPages > 0 && page > pagination.totalPages) {
      setPage(pagination.totalPages, { replace: true });
    }
  }, [loading, pagination, page, setPage]);

  const changePage = (p) => {
    setPage(p);
    window.scrollTo({ top: 0 });
  };

  let content;
  if (error) {
    content = <ErrorMessage message={error.message} onRetry={refetch} />;
  } else if (loading && listings.length === 0) {
    content = <Spinner />;
  } else if (listings.length === 0) {
    content = (
      <div>
        <EmptyState title="No listings found" message="Try changing your search or filters." />
        {hasCriteria && (
          <button onClick={resetFilters} className="mx-auto mt-3 block rounded bg-blue-700 px-4 py-2 text-white">
            Reset filters
          </button>
        )}
      </div>
    );
  } else {
    content = (
      <>
        <ul className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
          {listings.map((listing) => (
            <li key={listing.id}>
              <ListingCard listing={listing} action={<FavouriteButton listingId={listing.id} />} footer={<BundleButton listing={listing} />} />
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <Pagination page={page} totalPages={pagination?.totalPages ?? 1} onChange={changePage} />
        </div>
      </>
    );
  }

  return (
    <section aria-busy={loading}>
      <h1 className="mb-4 text-2xl font-semibold">Discover</h1>

      <FilterBar filters={filters} categories={categories ?? []} onChange={replaceFilters} />

      {Object.values(filterErrors).map((message) => (
        <p key={message} role="alert" className="mt-2 text-sm text-red-700">{message}</p>
      ))}

      <div className="my-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-gray-600">
          {pagination ? `${pagination.totalItems} listings` : ""}
        </p>
        <div className="flex items-center gap-3">
          {hasCriteria && (
            <button onClick={resetFilters} className="text-sm text-blue-700 underline">
              Reset filters
            </button>
          )}
          <SortSelect value={sort} onChange={(value) => setFilters({ sort: value })} />
        </div>
      </div>

      {content}
    </section>
  );
}
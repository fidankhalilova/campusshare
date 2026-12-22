import ListingCard from "../components/listings/ListingCard";
import Spinner from "../components/common/Spinner";
import ErrorMessage from "../components/common/ErrorMessage";
import EmptyState from "../components/common/EmptyState";
import Pagination from "../components/common/Pagination";
import { usePaginatedListings } from "../hooks/usePaginatedListings";

const NO_FILTERS = {};

export default function Discovery() {
  const { listings, pagination, page, setPage, loading, error, refetch } =
    usePaginatedListings(NO_FILTERS);

  if (error) return <ErrorMessage message={error.message} onRetry={refetch} />;
  if (loading && listings.length === 0) return <Spinner />;
  if (!loading && listings.length === 0)
    return <EmptyState title="No listings found" message="Try changing your search or filters." />;

  return (
    <section aria-busy={loading}>
      <div className="mb-4 flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold">Discover</h1>
        <p className="text-sm text-gray-600">{pagination?.totalItems} listings</p>
      </div>

      <ul className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
        {listings.map((listing) => (
          <li key={listing.id}>
            <ListingCard listing={listing} />
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <Pagination page={page} totalPages={pagination?.totalPages ?? 1} onChange={setPage} />
      </div>
    </section>
  );
}
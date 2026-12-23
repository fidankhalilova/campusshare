import FavouriteButton from "../components/listings/FavouriteButton";
import ListingCard from "../components/listings/ListingCard";
import { usePaginatedListings } from "../hooks/usePaginatedListings";

const NO_FILTERS = {};

export default function Discovery() {
  const { listings, pagination, page, setPage, loading, error, refetch } =
    usePaginatedListings(NO_FILTERS);

  // temporary plain states
  if (error)
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-800">{error.message}</p>
        <button onClick={refetch} className="mt-3 rounded bg-red-700 px-4 py-2 text-white hover:bg-red-800">
          Try again
        </button>
      </div>
    );
  if (loading && listings.length === 0)
    return <p role="status" className="p-8 text-center text-gray-500">Loading listings…</p>;
  if (!loading && listings.length === 0)
    return (
      <div className="p-8 text-center">
        <h1 className="text-xl font-semibold">No listings found</h1>
        <p className="text-gray-500">Try changing your search or filters.</p>
      </div>
    );

  return (
    <section aria-busy={loading}>
      <div className="mb-4 flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold">Discover</h1>
        <p className="text-sm text-gray-600">{pagination?.totalItems} listings</p>
      </div>

      <ul className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
        {listings.map((listing) => (
          <li key={listing.id}>
            <ListingCard listing={listing} action={<FavouriteButton listingId={listing.id} />} />
          </li>
        ))}
      </ul>

      <nav aria-label="Pagination" className="mt-6 flex items-center justify-center gap-4">
        <button
          onClick={() => setPage(page - 1)}
          disabled={!pagination?.hasPreviousPage}
          className="rounded border border-gray-300 bg-white px-3 py-1 disabled:opacity-40"
        >
          Previous
        </button>
        <span className="text-sm">Page {page} of {pagination?.totalPages ?? 1}</span>
        <button
          onClick={() => setPage(page + 1)}
          disabled={!pagination?.hasNextPage}
          className="rounded border border-gray-300 bg-white px-3 py-1 disabled:opacity-40"
        >
          Next
        </button>
      </nav>
    </section>
  );
}
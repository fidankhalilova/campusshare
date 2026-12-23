import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import Spinner from "../components/common/Spinner";
import FavouriteButton from "../components/listings/FavouriteButton";
import ListingCard from "../components/listings/ListingCard";
import { useFavourites } from "../hooks/useFavourites";
import { useFetch } from "../hooks/useFetch";

// Loads and shows one saved listing.
function FavouriteItem({ id }) {
  const { data: listing, loading, error, refetch } = useFetch(`/listings/${id}`);

  if (loading) return <Spinner />;
  if (error) {
    return (
      <div>
        <ErrorMessage message={error.message} onRetry={refetch} />
        <FavouriteButton listingId={id} />
      </div>
    );
  }

  return (
    <div>
      <ListingCard listing={listing} action={<FavouriteButton listingId={id} />} />
      {listing.status !== "active" && (
        <p className="mt-1 text-sm text-red-700">This listing is {listing.status}.</p>
      )}
    </div>
  );
}

export default function Favourites() {
  const { favourites } = useFavourites();

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Favourites</h1>
      {favourites.length === 0 && (
        <EmptyState title="No favourites yet" message="Click the heart on a listing to save it." />
      )}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {favourites.map((id) => (
          <li key={id}>
            <FavouriteItem id={id} />
          </li>
        ))}
      </ul>
    </section>
  );
}

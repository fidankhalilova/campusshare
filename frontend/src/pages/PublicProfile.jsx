import { useParams } from "react-router-dom";
import { useFetch } from "../hooks/useFetch";
import Spinner from "../components/common/Spinner";
import ErrorMessage from "../components/common/ErrorMessage";
import ListingCard from "../components/listings/ListingCard";
import NotFound from "./NotFound";
import { formatDate } from "../utils/dates";

export default function PublicProfile() {
  const { id } = useParams();
  const { data: user, loading, error, refetch } = useFetch(`/users/${id}`);
  const { data: listings } = useFetch(user ? "/listings" : null, { providerId: id });

  if (error?.status === 404) return <NotFound />;
  if (error) return <ErrorMessage message={error.message} onRetry={refetch} />;
  if (loading || !user) return <Spinner label="Loading profile…" />;

  return (
    <section>
      <div className="rounded-lg bg-white p-6">
        <h1 className="text-2xl font-semibold">{user.name}</h1>
        <p className="mt-1 text-gray-600">{user.roles.join(", ")}</p>
        <p className="text-gray-600">{user.location}</p>
        {user.bio && <p className="mt-2">{user.bio}</p>}
        {user.attributes.universityAffiliation && (
          <p className="text-gray-600">{user.attributes.universityAffiliation}</p>
        )}
        <p className="mt-2 text-sm text-gray-500">Member since {formatDate(user.createdAt)}</p>
      </div>

      {listings?.length > 0 && (
        <>
          <h2 className="mt-6 mb-3 text-xl font-semibold">Listings by {user.name}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <li key={listing.id}>
                <ListingCard listing={listing} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

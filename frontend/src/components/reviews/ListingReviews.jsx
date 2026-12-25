import Spinner from "../common/Spinner";
import ErrorMessage from "../common/ErrorMessage";
import RatingSummary from "./RatingSummary";
import ReviewList from "./ReviewList";
import { useListingReviews } from "../../hooks/useListingReviews";

export default function ListingReviews({ listingId }) {
  const { reviews, loading, error, refetch } = useListingReviews(listingId);

  return (
    <section aria-labelledby="reviews-heading" className="mt-8">
      <h2 id="reviews-heading" className="mb-3 text-xl font-semibold">Reviews</h2>
      {error ? (
        <ErrorMessage message={error.message} onRetry={refetch} />
      ) : loading ? (
        <Spinner />
      ) : (
        <div className="space-y-4">
          <RatingSummary reviews={reviews} />
          <ReviewList reviews={reviews} />
        </div>
      )}
    </section>
  );
}
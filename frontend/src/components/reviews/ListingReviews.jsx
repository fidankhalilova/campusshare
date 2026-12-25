import { useState } from "react";
import Spinner from "../common/Spinner";
import ErrorMessage from "../common/ErrorMessage";
import RatingSummary from "./RatingSummary";
import ReviewList from "./ReviewList";
import ReviewForm from "./ReviewForm";
import { useListingReviews } from "../../hooks/useListingReviews";
import { useFetch } from "../../hooks/useFetch";
import { useUser } from "../../hooks/useUser";

export default function ListingReviews({ listingId }) {
  const { currentUser, isConsumer } = useUser();
  const { reviews, loading, error, refetch } = useListingReviews(listingId);
  // the current user's completed rentals of this listing
  const { data: completed } = useFetch(isConsumer ? "/transactions" : null, {
    role: "consumer",
    status: "completed",
    listingId,
    limit: 100,
  });
  const [editing, setEditing] = useState(null); // null | "new" | a review id

  const reviewedIds = new Set(reviews.map((r) => r.transactionId));
  const eligible = (completed ?? []).filter((t) => !reviewedIds.has(t.id));
  const editingReview = reviews.find((r) => r.id === editing);

  const closeAndReload = () => {
    setEditing(null);
    refetch();
  };

  return (
    <section aria-labelledby="reviews-heading" className="mt-8">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="reviews-heading" className="text-xl font-semibold">Reviews</h2>
        {!loading && editing === null && eligible.length > 0 && (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="rounded bg-blue-700 px-3 py-1.5 text-sm text-white hover:bg-blue-800"
          >
            Write a review
          </button>
        )}
      </div>

      {editing === "new" && eligible.length > 0 && (
        <div className="mb-4">
          <ReviewForm
            transactionId={eligible[0].id}
            onSaved={closeAndReload}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}
      {editingReview && (
        <div className="mb-4">
          <ReviewForm
            key={editingReview.id}
            review={editingReview}
            onSaved={closeAndReload}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {error ? (
        <ErrorMessage message={error.message} onRetry={refetch} />
      ) : loading ? (
        <Spinner />
      ) : (
        <div className="space-y-4">
          <RatingSummary reviews={reviews} />
          <ReviewList reviews={reviews} currentUserId={currentUser.id} onEdit={setEditing} />
        </div>
      )}
    </section>
  );
}
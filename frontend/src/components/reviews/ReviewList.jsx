import { Link } from "react-router-dom";
import EmptyState from "../common/EmptyState";
import { useUser } from "../../hooks/useUser";

export default function ReviewList({ reviews, currentUserId, onEdit }) {
  const { users } = useUser();

  if (reviews.length === 0)
    return <EmptyState title="No reviews yet" message="Reviews appear after a rental is completed." />;

  const sorted = [...reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const authorName = (id) => users.find((u) => u.id === id)?.name ?? "Unknown user";

  return (
    <ul className="space-y-3">
      {sorted.map((review) => (
        <li key={review.id} className="rounded-lg border border-gray-200 bg-white p-3">
          <div className="flex items-center justify-between gap-2">
            <Link to={`/users/${review.authorId}`} className="font-medium hover:underline">
              {authorName(review.authorId)}
            </Link>
            <div className="flex items-center gap-3">
              {onEdit && review.authorId === currentUserId && (
                <button
                  type="button"
                  onClick={() => onEdit(review.id)}
                  className="text-sm text-blue-700 underline"
                >
                  Edit
                </button>
              )}
              <time dateTime={review.createdAt} className="text-sm text-gray-500">
                {new Date(review.createdAt).toLocaleDateString()}
              </time>
            </div>
          </div>
          <p aria-label={`${review.rating} out of 5`} className="text-yellow-500">
            {"★".repeat(review.rating)}
            <span className="text-gray-300">{"★".repeat(5 - review.rating)}</span>
          </p>
          {review.comment && <p className="mt-1 text-gray-800">{review.comment}</p>}
        </li>
      ))}
    </ul>
  );
}
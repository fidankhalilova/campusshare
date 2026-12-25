import { useState } from "react";
import { api } from "../../api/client";

const MAX_COMMENT = 2000;

// creates a review (transactionId) or edits one (review)
export default function ReviewForm({ transactionId, review, onSaved, onCancel }) {
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [comment, setComment] = useState(review?.comment ?? "");
  const [showErrors, setShowErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const ratingError = rating < 1 || rating > 5 ? "Choose a rating from 1 to 5." : null;
  const commentError =
    comment.length > MAX_COMMENT ? `The comment can have at most ${MAX_COMMENT} characters.` : null;

  async function handleSubmit(e) {
    e.preventDefault();
    setShowErrors(true);
    if (ratingError || commentError || submitting) return;
    setSubmitting(true);
    setServerError(null);
    try {
      const body = { rating, comment: comment.trim() };
      if (review) await api.patch(`/reviews/${review.id}`, body);
      else await api.post("/reviews", { transactionId, ...body });
      onSaved();
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3 rounded-lg border border-gray-200 bg-white p-4">
      <h3 className="font-semibold">{review ? "Edit your review" : "Write a review"}</h3>

      <fieldset>
        <legend className="mb-1 text-sm font-medium">Rating</legend>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className={`cursor-pointer rounded border px-3 py-1 text-sm focus-within:ring-2 focus-within:ring-blue-500 ${
                rating === n ? "border-blue-700 bg-blue-50 font-semibold" : "border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => setRating(n)}
                className="sr-only"
              />
              {n} ★
            </label>
          ))}
        </div>
        {showErrors && ratingError && <p role="alert" className="mt-1 text-sm text-red-700">{ratingError}</p>}
      </fieldset>

      <div>
        <label htmlFor="review-comment" className="mb-1 block text-sm font-medium">
          Comment (optional)
        </label>
        <textarea
          id="review-comment"
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full rounded border border-gray-300 p-2"
        />
        <p className="text-right text-xs text-gray-500">{comment.length} / {MAX_COMMENT}</p>
        {showErrors && commentError && <p role="alert" className="text-sm text-red-700">{commentError}</p>}
      </div>

      {serverError && <p role="alert" className="text-sm text-red-700">{serverError}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded bg-blue-700 px-4 py-2 text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {submitting ? "Saving…" : review ? "Save changes" : "Submit review"}
        </button>
        <button type="button" onClick={onCancel} className="rounded border border-gray-300 px-4 py-2">
          Cancel
        </button>
      </div>
    </form>
  );
}
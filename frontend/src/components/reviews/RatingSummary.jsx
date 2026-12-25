import { ratingSummary } from "../../utils/ratings";

export default function RatingSummary({ reviews }) {
  const { count, average, distribution } = ratingSummary(reviews);

  if (count === 0) return <p className="text-sm text-gray-600">No ratings yet.</p>;

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div>
        <p className="text-3xl font-bold">{average.toFixed(1)}</p>
        <p className="text-sm text-gray-600">
          out of 5 · {count} {count === 1 ? "review" : "reviews"}
        </p>
      </div>
      <ul aria-label="Rating distribution" className="min-w-52 flex-1 space-y-1">
        {[5, 4, 3, 2, 1].map((stars) => (
          <li key={stars} className="flex items-center gap-2 text-sm">
            <span className="w-12">{stars} star</span>
            <span aria-hidden="true" className="h-2 flex-1 overflow-hidden rounded bg-gray-200">
              <span
                className="block h-full bg-yellow-400"
                style={{ width: `${(distribution[stars] / count) * 100}%` }}
              />
            </span>
            <span className="w-6 text-right">{distribution[stars]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
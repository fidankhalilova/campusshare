import { Link } from "react-router-dom";
import { useUser } from "../../hooks/useUser";
import { attentionReason } from "../../utils/attention";

// The transactions where the current user has something to do.
export default function NeedsAttention({ transactions }) {
  const { currentUser } = useUser();
  const items = transactions
    .map((transaction) => ({ transaction, reason: attentionReason(transaction, currentUser.id) }))
    .filter((item) => item.reason !== null);

  return (
    <section className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4">
      <h2 className="mb-2 text-lg font-semibold">Needs your attention ({items.length})</h2>
      {items.length === 0 && <p className="text-sm">You have nothing to do right now.</p>}
      <ul className="grid gap-2 text-sm">
        {items.map(({ transaction, reason }) => (
          <li key={transaction.id}>
            <Link to={`/transactions/${transaction.id}`} className="font-medium text-blue-700 underline">
              {transaction.listingSnapshot.title}
            </Link>{" "}
            – {reason}
          </li>
        ))}
      </ul>
    </section>
  );
}

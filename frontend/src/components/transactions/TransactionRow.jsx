import { Link } from "react-router-dom";
import { useUser } from "../../hooks/useUser";
import { formatDate } from "../../utils/dates";
import Money from "../common/Money";
import StatusBadge from "../common/StatusBadge";
import OverdueLabel from "./OverdueLabel";

// One transaction in the list. Clicking it opens the details page.
export default function TransactionRow({ transaction }) {
  const { users, currentUser } = useUser();
  const { id, providerId, consumerId, status, quantity, totalPrice } = transaction;
  const { startDate, endDate } = transaction.requestDetails;

  // Show the other person, not the current user.
  const isProvider = providerId === currentUser.id;
  const otherUser = users.find((user) => user.id === (isProvider ? consumerId : providerId));

  return (
    <Link
      to={`/transactions/${id}`}
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 hover:border-blue-400"
    >
      <div>
        <h2 className="font-semibold">{transaction.listingSnapshot.title}</h2>
        <p className="text-sm text-gray-600">
          {isProvider ? "Requested by" : "Owned by"} {otherUser?.name ?? "Unknown user"}
        </p>
        <p className="text-sm text-gray-600">
          {formatDate(startDate)} – {formatDate(endDate)} · Quantity: {quantity}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Money amount={totalPrice} />
        <OverdueLabel transaction={transaction} />
        <StatusBadge status={status} />
      </div>
    </Link>
  );
}

import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import ErrorMessage from "../components/common/ErrorMessage";
import Money from "../components/common/Money";
import Spinner from "../components/common/Spinner";
import StatusBadge from "../components/common/StatusBadge";
import StartConversation from "../components/messages/StartConversation";
import OverdueLabel from "../components/transactions/OverdueLabel";
import StatusHistory from "../components/transactions/StatusHistory";
import TransactionActions from "../components/transactions/TransactionActions";
import { useFetch } from "../hooks/useFetch";
import { useUser } from "../hooks/useUser";
import { statusChangeErrorText } from "../utils/apiErrors";
import { formatDate } from "../utils/dates";
import { rentalDays } from "../utils/pricing";
import NotFound from "./NotFound";

export default function TransactionDetails() {
  const { id } = useParams();
  const { currentUser, users } = useUser();
  const { data: transaction, loading, error, refetch } = useFetch(`/transactions/${id}`);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  async function changeStatus(status, reason) {
    setSaving(true);
    setActionError("");
    try {
      // An empty reason is not sent.
      await api.patch(`/transactions/${id}/status`, { status, reason: reason || undefined });
    } catch (err) {
      setActionError(statusChangeErrorText(err));
    } finally {
      setSaving(false);
      refetch(); // also after an error, because someone else may have changed the status
    }
  }

  if (loading) return <Spinner label="Loading transaction…" />;
  if (error?.status === 404) return <NotFound />;
  if (error) return <ErrorMessage message={error.message} onRetry={refetch} />;

  // The snapshot keeps the title and location from the day of the request.
  const { listingSnapshot, quantity, unitPrice, totalPrice, consumerNote } = transaction;
  const { startDate, endDate } = transaction.requestDetails;
  const provider = users.find((user) => user.id === transaction.providerId);
  const consumer = users.find((user) => user.id === transaction.consumerId);
  // The message goes to the other side of the transaction.
  const isConsumer = currentUser.id === transaction.consumerId;
  const otherUserId = isConsumer ? transaction.providerId : transaction.consumerId;

  return (
    <section>
      <Link to="/transactions" className="text-sm text-blue-700 underline">← All transactions</Link>

      <div className="my-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{listingSnapshot.title}</h1>
        <StatusBadge status={transaction.status} />
        <OverdueLabel transaction={transaction} />
      </div>

      <ErrorMessage title="The status was not changed" message={actionError} className="mb-4" />
      <TransactionActions transaction={transaction} saving={saving} onAction={changeStatus} />

      <div className="mb-4">
        <StartConversation
          transactionId={transaction.id}
          otherUserId={otherUserId}
          label={isConsumer ? "Message the provider" : "Message the consumer"}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h2 className="mb-2 text-lg font-semibold">Rental</h2>
          <ul className="grid gap-1 text-sm">
            <li>Dates: {formatDate(startDate)} – {formatDate(endDate)}</li>
            <li>Duration: {rentalDays(startDate, endDate)} day(s)</li>
            <li>Quantity: {quantity}</li>
            <li>Collection point: {listingSnapshot.collectionLocation}</li>
            <li>
              Provider:{" "}
              <Link to={`/users/${transaction.providerId}`} className="text-blue-700 underline">
                {provider?.name ?? "Unknown user"}
              </Link>
            </li>
            <li>
              Consumer:{" "}
              <Link to={`/users/${transaction.consumerId}`} className="text-blue-700 underline">
                {consumer?.name ?? "Unknown user"}
              </Link>
            </li>
            {consumerNote && <li>Note: {consumerNote}</li>}
          </ul>
          <Link
            to={`/listings/${transaction.listingId}`}
            className="mt-3 inline-block text-sm text-blue-700 underline"
          >
            View listing
          </Link>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h2 className="mb-2 text-lg font-semibold">Price</h2>
          <ul className="grid gap-1 text-sm">
            <li>Price per day: <Money amount={unitPrice} /></li>
            <li className="font-semibold">Total: <Money amount={totalPrice} /></li>
          </ul>
          <p className="mt-2 text-sm text-gray-600">
            This price was locked when the request was made. It does not change if the listing price changes.
          </p>
        </div>
      </div>

      <h2 className="mt-6 mb-3 text-lg font-semibold">Status history</h2>
      <StatusHistory history={transaction.statusHistory} />
    </section>
  );
}

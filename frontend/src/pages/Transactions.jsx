import { useState } from "react";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import Pagination from "../components/common/Pagination";
import Spinner from "../components/common/Spinner";
import NeedsAttention from "../components/transactions/NeedsAttention";
import TransactionRow from "../components/transactions/TransactionRow";
import { useAllTransactions } from "../hooks/useAllTransactions";
import { useFetch } from "../hooks/useFetch";
import { useUser } from "../hooks/useUser";
import { STATUS_LABELS } from "../utils/statuses";

const TABS = [
  { role: "provider", label: "Incoming" }, // others want my items
  { role: "consumer", label: "Outgoing" }, // I want others' items
];

export default function Transactions() {
  const { isProvider } = useUser();
  const [role, setRole] = useState(isProvider ? "provider" : "consumer");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  // The backend does the filtering. An empty status means all statuses.
  const { data: transactions, pagination, loading, error, refetch } = useFetch("/transactions", {
    role,
    status,
    page,
    limit: 10,
  });

  // The attention list needs all transactions, not only the page below.
  const all = useAllTransactions();

  function changeRole(newRole) {
    setRole(newRole);
    setPage(1);
  }

  function changeStatus(event) {
    setStatus(event.target.value);
    setPage(1);
  }

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Transactions</h1>

      {!all.loading && !all.error && <NeedsAttention transactions={all.transactions} />}
      {all.error && (
        <ErrorMessage
          title="Could not load what needs your attention"
          message={all.error.message}
          onRetry={all.refetch}
          className="mb-6"
        />
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.role}
              type="button"
              onClick={() => changeRole(tab.role)}
              aria-pressed={role === tab.role}
              className={`rounded px-4 py-2 text-sm font-medium ${
                role === tab.role ? "bg-blue-700 text-white" : "border border-gray-300 bg-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm">
          Status
          <select
            value={status}
            onChange={changeStatus}
            className="rounded border border-gray-300 bg-white px-2 py-1"
          >
            <option value="">All</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      {loading && <Spinner label="Loading transactions…" />}
      {error && <ErrorMessage message={error.message} onRetry={refetch} />}
      {!loading && !error && transactions.length === 0 && (
        <EmptyState title="No transactions found" message="Try the other tab or another status." />
      )}
      {!loading && !error && transactions.length > 0 && (
        <>
          <ul className="mb-6 grid gap-3">
            {transactions.map((transaction) => (
              <li key={transaction.id}>
                <TransactionRow transaction={transaction} />
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={pagination.totalPages} onChange={setPage} />
        </>
      )}
    </section>
  );
}

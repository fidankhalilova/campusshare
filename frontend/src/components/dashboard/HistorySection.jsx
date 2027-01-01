import { useState } from "react";
import { useUser } from "../../hooks/useUser";
import { filterHistory } from "../../utils/activity";
import { isTerminal, STATUS_LABELS } from "../../utils/statuses";
import TransactionList from "./TransactionList";

const SELECT_CLASS = "rounded border border-gray-300 bg-white px-2 py-1";

// Finished transactions with a filter by role and status, and a sort order.
export default function HistorySection({ history }) {
  const { currentUser } = useUser();
  const [filters, setFilters] = useState({ role: "", status: "", sort: "newest" });

  const visible = filterHistory(history, filters, currentUser.id);

  function handleChange(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value });
  }

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold">History ({visible.length})</h2>
      <div className="mb-3 flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          Show
          <select name="role" value={filters.role} onChange={handleChange} className={SELECT_CLASS}>
            <option value="">All</option>
            <option value="consumer">Borrowed</option>
            <option value="provider">Lent</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          Status
          <select name="status" value={filters.status} onChange={handleChange} className={SELECT_CLASS}>
            <option value="">All</option>
            {Object.keys(STATUS_LABELS).filter(isTerminal).map((status) => (
              <option key={status} value={status}>{STATUS_LABELS[status]}</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2">
          Sort by
          <select name="sort" value={filters.sort} onChange={handleChange} className={SELECT_CLASS}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="price">Highest price</option>
          </select>
        </label>
      </div>
      <TransactionList transactions={visible} emptyText="No finished transactions match." />
    </section>
  );
}

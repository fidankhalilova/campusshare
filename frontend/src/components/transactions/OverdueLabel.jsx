import { isOverdue } from "../../utils/dates";

// Shown only when the item was collected and its end date has passed.
export default function OverdueLabel({ transaction }) {
  if (!isOverdue(transaction)) return null;
  return <span className="rounded-full bg-red-100 px-3 py-0.5 font-semibold text-red-800">Overdue</span>;
}

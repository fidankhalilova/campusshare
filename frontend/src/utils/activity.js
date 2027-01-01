import { compareDates } from "./dates.js";
import { isTerminal } from "./statuses.js";

const byStartDate = (a, b) => compareDates(a.requestDetails.startDate, b.requestDetails.startDate);
const byEndDate = (a, b) => compareDates(a.requestDetails.endDate, b.requestDetails.endDate);

// Splits transactions into three groups. Every transaction is in exactly one group.
export function groupTransactions(transactions) {
  return {
    active: transactions.filter((t) => t.status === "in_progress").sort(byEndDate),
    upcoming: transactions.filter((t) => t.status === "pending" || t.status === "confirmed").sort(byStartDate),
    history: transactions.filter((t) => isTerminal(t.status)),
  };
}

const SORTS = {
  newest: (a, b) => byStartDate(b, a),
  oldest: byStartDate,
  price: (a, b) => b.totalPrice - a.totalPrice,
};

// role: "" (all), "consumer" (borrowed) or "provider" (lent). status: "" means all.
export function filterHistory(history, { role, status, sort }, userId) {
  return history
    .filter((t) => role !== "consumer" || t.consumerId === userId)
    .filter((t) => role !== "provider" || t.providerId === userId)
    .filter((t) => status === "" || t.status === status)
    .sort(SORTS[sort]);
}

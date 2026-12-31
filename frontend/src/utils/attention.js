import { compareDates, isOverdue, today } from "./dates.js";

// Explains what this user should do about a transaction.
// Returns null when there is nothing to do.
export function attentionReason(transaction, userId, currentDate = today()) {
  const { status, expired } = transaction;
  const { startDate, endDate } = transaction.requestDetails;
  const isProvider = transaction.providerId === userId;

  if (status === "pending" && isProvider) {
    return expired
      ? "The start date has passed. Reject this request."
      : "New request. Approve or reject it.";
  }

  if (status === "confirmed") {
    if (expired) return "The item was not collected and the dates have passed. Cancel this rental.";
    if (compareDates(startDate, currentDate) <= 0) {
      return isProvider ? "Ready for collection. Hand over the item." : "Ready for collection. Pick up the item.";
    }
  }

  if (status === "in_progress") {
    if (isOverdue(transaction, currentDate)) {
      return isProvider ? "Overdue. The item was not returned." : "Overdue. Please return the item.";
    }
    if (endDate === currentDate) return "The item must be returned today.";
  }

  return null;
}

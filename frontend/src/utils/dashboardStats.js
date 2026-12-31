import { isOverdue, today } from "./dates.js";

// Calculates the dashboard numbers from all transactions of one user.
export function dashboardStats(transactions, userId, currentDate = today()) {
  const borrowing = transactions.filter((t) => t.consumerId === userId);
  const lending = transactions.filter((t) => t.providerId === userId);

  // A rental counts as borrowed or lent only after the item was collected.
  const wasCollected = (t) => t.status === "in_progress" || t.status === "completed";
  const notReturned = transactions.filter((t) => t.status === "in_progress");
  const overdue = notReturned.filter((t) => isOverdue(t, currentDate));

  return {
    borrowed: borrowing.filter(wasCollected).length,
    lent: lending.filter(wasCollected).length,
    overdue: overdue.length,
    upcomingReturns: notReturned.length - overdue.length,
    // Money in qəpik. Only returned rentals are counted.
    earnings: lending
      .filter((t) => t.status === "completed")
      .reduce((sum, t) => sum + t.totalPrice, 0),
  };
}

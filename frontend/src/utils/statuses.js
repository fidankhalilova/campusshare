// Who can change a transaction from one status to another.
// These are the same rules as in backend/src/transactions.js.
const TRANSITIONS = [
  { from: 'pending', to: 'confirmed', by: ['provider'], name: 'confirm', label: 'Approve' },
  { from: 'pending', to: 'rejected', by: ['provider'], name: 'reject', label: 'Reject' },
  { from: 'pending', to: 'withdrawn', by: ['consumer'], name: 'withdraw', label: 'Withdraw' },
  { from: 'confirmed', to: 'in_progress', by: ['provider'], name: 'start', label: 'Mark as collected' },
  { from: 'confirmed', to: 'cancelled', by: ['provider', 'consumer'], name: 'cancel', label: 'Cancel' },
  { from: 'in_progress', to: 'completed', by: ['provider'], name: 'complete', label: 'Mark as returned' },
]

// The names we show to the user instead of the backend statuses.
export const STATUS_LABELS = {
  pending: 'Requested',
  confirmed: 'Approved',
  in_progress: 'Collected',
  completed: 'Returned',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  cancelled: 'Cancelled',
}

// role is 'provider' or 'consumer'
export function allowedActions(status, role) {
  return TRANSITIONS.filter((t) => t.from === status && t.by.includes(role))
}

// A terminal status is final: nothing can happen after it.
export function isTerminal(status) {
  return ['completed', 'rejected', 'withdrawn', 'cancelled'].includes(status)
}
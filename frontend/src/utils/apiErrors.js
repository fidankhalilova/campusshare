// Helpers for errors thrown by api/client.js (ApiError: status, code, message, details).

// 422 VALIDATION_ERROR carries details like { endDate: 'Invalid value.' }.
// Returns that map, or {} for any other error.
export function fieldErrorsFrom(error) {
  return error?.status === 422 && error.details && typeof error.details === 'object' ? error.details : {}
}

// Text for a banner. Network and server errors already have a readable message.
export function errorText(error) {
  return error?.message || 'Unexpected error. Please try again.'
}

// Clear messages for the reasons why the backend can refuse a status change.
const STATUS_CHANGE_MESSAGES = {
  INSUFFICIENT_CAPACITY: 'There are not enough free items for these dates, so this request cannot be approved.',
  AVAILABILITY_EXPIRED: 'The rental start date has passed, so this request can no longer be approved.',
  AVAILABILITY_INACTIVE: 'The listing is not available for these dates anymore.',
  INVALID_TRANSACTION_TIME: 'The item can only be marked as collected during the rental dates.',
  INVALID_STATUS_TRANSITION: 'The status was already changed. The page now shows the latest status.',
}

export function statusChangeErrorText(error) {
  return STATUS_CHANGE_MESSAGES[error?.code] ?? errorText(error)
}

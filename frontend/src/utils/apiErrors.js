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
